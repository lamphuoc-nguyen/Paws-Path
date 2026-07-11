# Directory: ai-module

## File: ai-module\Dockerfile
``text
# ─── Stage 1: Install dependencies ─────────────────────────────────────────
FROM python:3.11-slim AS builder
WORKDIR /app

# Cài build tools cần thiết (một số package cần compile)
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements và install vào /install để copy sang stage sau
COPY requirements.txt .
RUN pip install --upgrade pip && \
    pip install --prefix=/install --no-cache-dir -r requirements.txt

# ─── Stage 2: Runtime image nhỏ gọn ────────────────────────────────────────
FROM python:3.11-slim AS runner
WORKDIR /app

# Tạo user non-root
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

# Copy packages đã install từ stage builder
COPY --from=builder /install /usr/local

# Copy source code
COPY core/ ./core/
COPY features/ ./features/
COPY main.py .

# Tạo thư mục models và phân quyền
RUN mkdir -p /app/models && chown -R appuser:appgroup /app
USER appuser

EXPOSE 8000

# --workers 1: dùng 1 worker vì model load vào RAM (nhiều worker = tốn RAM gấp bội)
# --host 0.0.0.0: lắng nghe mọi interface trong container
CMD ["uvicorn", "main:app", \
     "--host", "0.0.0.0", \
     "--port", "8000", \
     "--workers", "1"]
``

## File: ai-module\DeepSeek_Web\.env.example
``text
# DeepSeek Account Credentials
DEEPSEEK_EMAIL=""
DEEPSEEK_PASSWORD=""

# For multiple accounts rotation (comma-separated email:password)
# DEEPSEEK_ACCOUNTS=email1:pass1,email2:pass2

# OpenAI-Compatible API Configuration
API_KEY=sk-my-secret-key-1
PORT=5001
HOST=0.0.0.0
``

## File: ai-module\DeepSeek_Web\.gitignore
``text
# Ignore environment configuration files containing sensitive credentials
.env

# Ignore Python compiled files and bytecode
__pycache__/
*.py[cod]
*$py.class

# Ignore test logs and output JSON files
*.log
deepseek_chat_history.json
deepseek_response.json

# Ignore IDE configuration files
.vscode/
.idea/
*.suo
*.ntvs*
*.njsproj
*.sln
*.swp
``

## File: ai-module\DeepSeek_Web\deepseek_client.py
``text


import sys
import json
import time
import threading
import queue
from cloakbrowser import launch
from pow_solver import solve_challenge

# Force UTF-8 encoding for stdout and stderr on Windows to avoid UnicodeEncodeError
if sys.platform.startswith('win'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except AttributeError:
        pass

# ============================================================
# CONSTANTS
# ============================================================
BASE_URL = "https://chat.deepseek.com"
CLIENT_VERSION = "2.0.4"

BASE_HEADERS = {
    "Host":              "chat.deepseek.com",
    "Accept":            "application/json",
    "Content-Type":      "application/json",
    "accept-charset":    "UTF-8",
    "User-Agent":        f"DeepSeek/{CLIENT_VERSION} Android/35",
    "x-client-platform": "android",
    "x-client-version":  CLIENT_VERSION,
    "x-client-locale":   "zh_CN",
}

LOGIN_URL          = f"{BASE_URL}/api/v0/users/login"
CREATE_SESSION_URL = f"{BASE_URL}/api/v0/chat_session/create"
CREATE_POW_URL     = f"{BASE_URL}/api/v0/chat/create_pow_challenge"
COMPLETION_URL     = f"{BASE_URL}/api/v0/chat/completion"
CONTINUE_URL       = f"{BASE_URL}/api/v0/chat/continue"
DELETE_SESSION_URL = f"{BASE_URL}/api/v0/chat_session/delete"
COMPLETION_TARGET_PATH = "/api/v0/chat/completion"

MODEL_MAP = {
    "deepseek-v4-flash":  "default",
    "deepseek-v4-pro":    "expert",
    "deepseek-r2":        "expert",
    "deepseek-chat":      "default",
    "deepseek-reasoner":  "expert",
    "deepseek-v3":        "default",
    "deepseek-r1":        "expert",
}

def get_model_type(model: str) -> str:
    return MODEL_MAP.get(model.lower().strip(), "default")


# ============================================================
# BROWSER SESSION (singleton per thread)
# ============================================================

class PlaywrightWorker(threading.Thread):
    def __init__(self, fingerprint: str = "88888"):
        super().__init__(name="PlaywrightWorker", daemon=True)
        self.fingerprint = fingerprint
        self.task_queue = queue.Queue()
        self._sse_queue = queue.Queue()
        self.init_queue = queue.Queue()
        self.browser = None
        self.page = None

    def run(self):
        try:
            self.browser = launch(
                headless=True,
                humanize=False,
                args=[
                    f'--fingerprint={self.fingerprint}',
                    '--fingerprint-platform=windows',
                ]
            )
            self.page = self.browser.new_page()

            self.page.expose_function("_py_sse_chunk", self._on_sse_chunk)
            self.page.expose_function("_py_sse_done",  self._on_sse_done)

            # Log console messages from JS to Python console for debugging
            self.page.on("console", lambda msg: print(f"[browser console] {msg.type}: {msg.text}"))

            # Điều hướng vào deepseek trước để setup context/cookies + same-origin fetch
            self.page.goto(
                "https://chat.deepseek.com",
                wait_until="networkidle",
                timeout=30000
            )
            import time as _time
            _time.sleep(3)
            self.init_queue.put(("ok", None))
        except Exception as e:
            self.init_queue.put(("error", e))
            return

        while True:
            task = self.task_queue.get()
            if task is None:
                break
            action, args, resp_queue = task
            try:
                if action == "post_json":
                    url = args[0] if args else ""
                    # print(f"[worker] Executing post_json to {url}...")
                    res = self._post_json(*args)
                    # print(f"[worker] post_json to {url} done.")
                    resp_queue.put(("ok", res))
                elif action == "post_sse_stream":
                    url = args[0] if args else ""
                    # print(f"[worker] Executing post_sse_stream to {url}...")
                    self._post_sse_stream(*args, resp_queue)
                    # print(f"[worker] post_sse_stream to {url} done.")
                elif action == "close":
                    # print(f"[worker] Closing browser...")
                    if self.browser:
                        self.browser.close()
                    # print(f"[worker] Browser closed.")
                    resp_queue.put(("ok", None))
                    break
                else:
                    resp_queue.put(("error", ValueError(f"Unknown action: {action}")))
            except Exception as e:
                # print(f"[worker] Action {action} failed: {e}")
                resp_queue.put(("error", e))

    def _on_sse_chunk(self, chunk: str):
        # print(f"[worker] Callback chunk received: {chunk.strip()}")
        self._sse_queue.put(("chunk", chunk))

    def _on_sse_done(self):
        # print("[worker] Callback done received.")
        self._sse_queue.put(("done", None))

    def _post_json(self, url: str, headers: dict, payload: dict) -> dict:
        result = self.page.evaluate(
            """async ([url, headers, body]) => {
                try {
                    const resp = await fetch(url, {
                        method:  'POST',
                        headers: headers,
                        body:    body,
                    });
                    const text = await resp.text();
                    return { status: resp.status, body: text, ok: true };
                } catch(e) {
                    return { status: 0, body: '', error: e.toString(), ok: false };
                }
            }""",
            [url, headers, json.dumps(payload or {})]
        )
        if not result.get('ok'):
            raise RuntimeError(f"Fetch error: {result.get('error', 'unknown')}")
        if result['status'] >= 400:
            raise RuntimeError(f"HTTP {result['status']}: {result['body'][:300]}")
        raw = result['body']
        if not raw or not raw.strip():
            raise RuntimeError(
                f"Empty response body from {url}\n"
                f"Status: {result['status']}\n"
                f"Thử: trang chưa load xong hoặc bị bot-detect"
            )
        try:
            return json.loads(raw)
        except json.JSONDecodeError as e:
            raise RuntimeError(f"JSON parse lỗi: {e}\nRaw ({len(raw)} chars): {raw[:500]}")

    def _post_sse_stream(self, url: str, headers: dict, payload: dict, resp_queue: queue.Queue):
        self.page.evaluate(
            """async ([url, headers, body]) => {
                window._sse_chunks = [];
                window._sse_done = false;
                console.log("JS: Starting fetch to " + url);
                fetch(url, {
                    method:  'POST',
                    headers: headers,
                    body:    body,
                }).then(async resp => {
                    console.log("JS: Fetch responded with status " + resp.status);
                    if (resp.status >= 400) {
                        const errText = await resp.text();
                        window._sse_chunks.push("error: HTTP " + resp.status + ": " + errText);
                        return;
                    }
                    const reader  = resp.body.getReader();
                    const decoder = new TextDecoder();
                    let   buffer  = '';
                    while (true) {
                        const { done, value } = await reader.read();
                        if (done) break;
                        buffer += decoder.decode(value, { stream: true });
                        const lines = buffer.split('\\n');
                        buffer = lines.pop();
                        for (const line of lines) {
                            window._sse_chunks.push(line + '\\n');
                        }
                    }
                    if (buffer) window._sse_chunks.push(buffer);
                }).catch(e => {
                    console.error("JS: Fetch catch error:", e.toString());
                    window._sse_chunks.push("error: " + e.toString());
                }).finally(() => {
                    console.log("JS: Fetch flow finished");
                    window._sse_done = true;
                });
            }""",
            [url, headers, json.dumps(payload or {})]
        )

        stream_done = False
        while not stream_done:
            self.page.wait_for_timeout(100)
            result = self.page.evaluate("""() => {
                const chunks = window._sse_chunks || [];
                window._sse_chunks = [];
                return { chunks: chunks, done: window._sse_done || false };
            }""")
            # print(f"[worker] Poll result: {result}")
            
            for chunk in result["chunks"]:
                if chunk.startswith("error: "):
                    resp_queue.put(("error", RuntimeError(chunk[7:])))
                    stream_done = True
                    break
                resp_queue.put(("chunk", chunk))
                
            if stream_done:
                break
                
            if result["done"]:
                stream_done = True
                resp_queue.put(("done", None))


class BrowserSession:
    """
    Một browser instance dùng cloakbrowser.
    Dùng page.evaluate(fetch...) để gọi API — fingerprint chuẩn như browser thật.
    Chạy các Playwright calls trên PlaywrightWorker thread để đảm bảo thread safety.
    """

    def __init__(self, fingerprint: str = "88888"):
        self._worker = PlaywrightWorker(fingerprint)
        self._worker.start()
        status, res = self._worker.init_queue.get()
        if status == "error":
            raise RuntimeError(f"Browser initialization failed: {res}")

    def close(self):
        try:
            resp_queue = queue.Queue()
            self._worker.task_queue.put(("close", (), resp_queue))
            resp_queue.get()
        except Exception as e:
            print(f"[browser] Close error: {e}")

    def post_json(self, url: str, extra_headers: dict = None, payload: dict = None) -> dict:
        headers = {**BASE_HEADERS, **(extra_headers or {})}
        resp_queue = queue.Queue()
        self._worker.task_queue.put(("post_json", (url, headers, payload), resp_queue))
        status, res = resp_queue.get()
        if status == "error":
            raise res
        return res

    def post_sse_stream(self, url: str, extra_headers: dict = None, payload: dict = None):
        headers = {**BASE_HEADERS, **(extra_headers or {})}
        resp_queue = queue.Queue()
        self._worker.task_queue.put(("post_sse_stream", (url, headers, payload), resp_queue))
        while True:
            status, val = resp_queue.get()
            if status == "error":
                raise val
            elif status == "done":
                break
            elif status == "chunk":
                yield val



# ============================================================
# GLOBAL SESSION POOL (đơn giản: 1 session)
# ============================================================

_default_session: BrowserSession = None
_session_lock = threading.Lock()

def get_default_session() -> BrowserSession:
    global _default_session
    with _session_lock:
        if _default_session is None:
            print("[browser] Khởi tạo browser session...")
            _default_session = BrowserSession()
            print("[browser] Sẵn sàng.")
        return _default_session

def make_session() -> BrowserSession:
    """Alias để tương thích với code cũ"""
    return get_default_session()


# ============================================================
# AUTH HEADERS
# ============================================================

def auth_headers(token: str) -> dict:
    return {"authorization": f"Bearer {token}"}


# ============================================================
# LOGIN
# ============================================================

def login(email: str = None, password: str = None,
          mobile: str = None, area_code: str = None,
          session: BrowserSession = None) -> str:
    if session is None:
        session = get_default_session()

    payload = {
        "password":  password.strip(),
        "device_id": "deepseek_to_api",
        "os":        "android",
    }
    if email:
        payload["email"] = email.strip()
    elif mobile:
        payload["mobile"] = mobile.strip()
        if area_code:
            payload["area_code"] = area_code
    else:
        raise ValueError("Cần email hoặc mobile")

    data = session.post_json(LOGIN_URL, payload=payload)

    if data.get("code") != 0:
        raise RuntimeError(f"Login thất bại: {data.get('msg')}")

    biz = data.get("data", {})
    if biz.get("biz_code", 0) != 0:
        raise RuntimeError(f"Login thất bại: {biz.get('biz_msg')}")

    token = biz.get("biz_data", {}).get("user", {}).get("token", "").strip()
    if not token:
        raise RuntimeError("Không lấy được token")
    return token


# ============================================================
# CREATE SESSION
# ============================================================

def create_session(token: str, session: BrowserSession = None) -> str:
    if session is None:
        session = get_default_session()

    data = session.post_json(
        CREATE_SESSION_URL,
        extra_headers=auth_headers(token),
        payload={"agent": "chat"}
    )
    if data.get("code") != 0:
        raise RuntimeError(f"Create session thất bại: {data.get('msg')}")

    biz = data.get("data", {}).get("biz_data", {})
    sid = biz.get("id") or biz.get("chat_session", {}).get("id", "")
    if not sid:
        raise RuntimeError("Không lấy được session_id")
    return sid.strip()


# ============================================================
# GET POW
# ============================================================

def get_pow(token: str, target_path: str = COMPLETION_TARGET_PATH,
            session: BrowserSession = None) -> str:
    if session is None:
        session = get_default_session()

    data = session.post_json(
        CREATE_POW_URL,
        extra_headers=auth_headers(token),
        payload={"target_path": target_path}
    )
    if data.get("code") != 0:
        raise RuntimeError(f"Get PoW thất bại: {data.get('msg')}")

    challenge = data.get("data", {}).get("biz_data", {}).get("challenge", {})
    return solve_challenge(challenge)


# ============================================================
# SSE PARSER (từ raw lines → dict chunks)
# ============================================================

def extract_content_recursive(items: list, default_type: str):
    parts = []
    finished = False
    for it in items:
        if not isinstance(it, dict):
            continue
        item_path = it.get("p", "")
        item_v = it.get("v")
        if item_v is None:
            continue
        if item_path in ("response/status", "status"):
            if isinstance(item_v, str) and item_v.upper() == "FINISHED":
                return [], True
            continue
        if item_path in ("response/search_status", "quasi_status", "elapsed_secs", "pending_fragment", "conversation_mode"):
            continue
        if any(pat in item_path for pat in ("quasi_status", "elapsed_secs", "pending_fragment", "conversation_mode")):
            continue
        if item_path.startswith("response/fragments/") and item_path.endswith("/status"):
            continue
            
        content = it.get("content", "")
        if content:
            frag_type = it.get("type", "").upper()
            if frag_type in ("THINK", "THINKING"):
                parts.append((content, "thinking"))
            elif frag_type == "RESPONSE":
                parts.append((content, "text"))
            else:
                parts.append((content, default_type))
            continue
            
        part_type = default_type
        if "thinking" in item_path:
            part_type = "thinking"
        elif "content" in item_path or item_path in ("response", "fragments"):
            part_type = "text"
            
        if isinstance(item_v, str):
            if not (item_path in ("response/status", "status")) and item_v != "FINISHED":
                parts.append((item_v, part_type))
        elif isinstance(item_v, list):
            for inner in item_v:
                if isinstance(inner, dict):
                    ct = inner.get("content", "")
                    if ct:
                        frag_type = inner.get("type", "").upper()
                        if frag_type in ("THINK", "THINKING"):
                            parts.append((ct, "thinking"))
                        elif frag_type == "RESPONSE":
                            parts.append((ct, "text"))
                        else:
                            parts.append((ct, part_type))
                elif isinstance(inner, str):
                    parts.append((inner, part_type))
    return parts, finished

def parse_chunk_content(chunk: dict, thinking_enabled: bool, current_type: str):
    if "v" not in chunk:
        return [], False, current_type
        
    v = chunk["v"]
    p = chunk.get("p", "")
    
    if p in ("response/search_status", "quasi_status", "elapsed_secs", "pending_fragment", "conversation_mode"):
        return [], False, current_type
    if any(pat in p for pat in ("quasi_status", "elapsed_secs", "pending_fragment", "conversation_mode")):
        return [], False, current_type
    if p.startswith("response/fragments/") and p.endswith("/status"):
        return [], False, current_type
        
    if p in ("response/status", "status") and isinstance(v, str):
        if v.upper() == "FINISHED":
            return [], True, current_type
        return [], False, current_type
        
    new_type = current_type
    
    if p == "response/content":
        new_type = "text"
    elif p == "response/thinking_content":
        if not thinking_enabled or new_type != "text":
            new_type = "thinking"
            
    parts = []
    
    if p == "response/fragments" and isinstance(v, list):
        for frag in v:
            if isinstance(frag, dict):
                frag_type = frag.get("type", "").upper()
                content = frag.get("content", "")
                if frag_type in ("THINK", "THINKING"):
                    new_type = "thinking"
                    parts.append((content, "thinking"))
                elif frag_type == "RESPONSE":
                    new_type = "text"
                    parts.append((content, "text"))
                else:
                    parts.append((content, "text"))
                    
    if p == "response" and isinstance(v, list):
        for it in v:
            if isinstance(it, dict) and it.get("p") == "fragments" and it.get("o") == "APPEND":
                frags = it.get("v", [])
                if isinstance(frags, list):
                    for frag in frags:
                        if isinstance(frag, dict):
                            frag_type = frag.get("type", "").upper()
                            if frag_type in ("THINK", "THINKING"):
                                new_type = "thinking"
                            elif frag_type == "RESPONSE":
                                new_type = "text"
                                
    part_type = "text"
    if p == "response/thinking_content":
        part_type = "thinking" if (not thinking_enabled or new_type != "text") else "text"
    elif p == "response/content":
        part_type = "text"
    elif "response/fragments" in p and "/content" in p:
        part_type = new_type
    elif p == "":
        part_type = new_type if new_type else "text"
        
    finished = False
    if isinstance(v, str):
        if v == "FINISHED" and p in ("", "status"):
            finished = True
        elif not (p in ("response/status", "status")):
            parts.append((v, part_type))
    elif isinstance(v, list):
        pp, fin = extract_content_recursive(v, part_type)
        if fin:
            finished = True
        parts.extend(pp)
    elif isinstance(v, dict):
        appended = False
        if p in ("response/content", "response/thinking_content", ""):
            text = v.get("text", "")
            if not text:
                text = v.get("content", "")
            if text:
                parts.append((text, part_type))
                appended = True
                
        if not appended:
            resp = v.get("response", v) if isinstance(v.get("response"), dict) else v
            frags = resp.get("fragments", [])
            if isinstance(frags, list):
                for item in frags:
                    if isinstance(item, dict):
                        frag_type = item.get("type", "").upper()
                        content = item.get("content", "")
                        if frag_type in ("THINK", "THINKING"):
                            new_type = "thinking"
                            parts.append((content, "thinking"))
                        elif frag_type == "RESPONSE":
                            new_type = "text"
                            parts.append((content, "text"))
                        else:
                            parts.append((content, part_type))
                            
    filtered_parts = []
    for text, p_type in parts:
        if not text:
            continue
        import re
        text = re.sub(r'(?i)</?\s*think\s*>', '', text)
        if p_type == "thinking" and not thinking_enabled:
            continue
        filtered_parts.append((text, p_type))
        
    return filtered_parts, finished, new_type

def parse_sse_lines(lines_iter):
    """Generator: yield parsed dict từ SSE data lines"""
    current_type = ""
    for line in lines_iter:
        line = line.strip()
        if not line or not line.startswith("data:"):
            continue
        data_str = line[5:].strip()
        if data_str == "[DONE]":
            return
        try:
            chunk = json.loads(data_str)
        except json.JSONDecodeError:
            continue
            
        if "response_message_id" in chunk:
            yield {"response_message_id": chunk["response_message_id"]}
            
        parts, finished, current_type = parse_chunk_content(chunk, True, current_type)
        
        for text, p_type in parts:
            if p_type == "thinking":
                yield {"p": "response/thinking_content", "v": text}
            else:
                yield {"p": "response/content", "v": text}
                
        if finished:
            yield {"p": "response/status", "v": "FINISHED"}

def parse_sse_stream(response):
    """Alias dùng với SSE line generator từ BrowserSession"""
    return parse_sse_lines(response)


# ============================================================
# CALL COMPLETION
# ============================================================

def call_completion(token: str, session_id: str, prompt: str,
                    model: str = "deepseek-v4-flash",
                    thinking: bool = False,
                    search: bool = False,
                    pow_response: str = "",
                    ref_file_ids: list = None,
                    parent_message_id=None,
                    pass_through: dict = None,
                    http_session: BrowserSession = None):
    """Trả về generator SSE lines"""
    if http_session is None:
        http_session = get_default_session()

    headers = {**auth_headers(token), "x-ds-pow-response": pow_response}
    payload = {
        "chat_session_id":   session_id,
        "model_type":        get_model_type(model),
        "parent_message_id": parent_message_id,
        "prompt":            prompt,
        "ref_file_ids":      ref_file_ids or [],
        "thinking_enabled":  thinking,
        "search_enabled":    search,
    }
    if pass_through:
        payload.update(pass_through)

    return http_session.post_sse_stream(
        COMPLETION_URL,
        extra_headers=headers,
        payload=payload
    )


# ============================================================
# CALL CONTINUE
# ============================================================

def call_continue(token: str, session_id: str, message_id: int,
                  pow_response: str = "",
                  http_session: BrowserSession = None):
    if http_session is None:
        http_session = get_default_session()

    headers = {**auth_headers(token), "x-ds-pow-response": pow_response}
    payload = {
        "chat_session_id":    session_id,
        "message_id":         message_id,
        "fallback_to_resume": True,
    }
    return http_session.post_sse_stream(
        CONTINUE_URL,
        extra_headers=headers,
        payload=payload
    )


# ============================================================
# DELETE SESSION
# ============================================================

def delete_session(token: str, session_id: str,
                   http_session: BrowserSession = None):
    if http_session is None:
        http_session = get_default_session()
    try:
        http_session.post_json(
            DELETE_SESSION_URL,
            extra_headers=auth_headers(token),
            payload={"chat_session_id": session_id}
        )
    except Exception as e:
        print(f"[browser] Delete session failed: {e}")


# ============================================================
# COLLECT FULL RESPONSE (non-stream, với auto-continue)
# ============================================================

def collect_response(token: str, session_id: str, prompt: str,
                     model: str = "deepseek-v4-flash",
                     thinking: bool = False,
                     search: bool = False,
                     http_session: BrowserSession = None,
                     max_continue_rounds: int = 8) -> dict:

    if http_session is None:
        http_session = get_default_session()

    text_parts     = []
    thinking_parts = []
    finish_reason  = "stop"
    msg_id         = 0
    last_status    = ""

    def process(lines_gen):
        nonlocal msg_id, last_status, finish_reason
        for chunk in parse_sse_lines(lines_gen):
            if chunk.get("response_message_id"):
                msg_id = int(chunk["response_message_id"])

            p = chunk.get("p", "")
            v = chunk.get("v")

            if "status" in p and isinstance(v, str):
                last_status = v
                if v.upper() == "CONTENT_FILTER":
                    finish_reason = "content_filter"

            if "auto_continue" in p and v is True:
                last_status = "AUTO_CONTINUE"

            if isinstance(v, str) and "content" in p:
                if "thinking" in p.lower():
                    thinking_parts.append(v)
                else:
                    text_parts.append(v)

    pow_resp = get_pow(token, session=http_session)
    lines = call_completion(
        token=token, session_id=session_id, prompt=prompt,
        model=model, thinking=thinking, search=search,
        pow_response=pow_resp, http_session=http_session,
    )
    process(lines)

    for rnd in range(max_continue_rounds):
        if last_status.upper() not in ("INCOMPLETE", "AUTO_CONTINUE"):
            break
        if msg_id <= 0:
            break
        print(f"[auto_continue] round {rnd+1}, msg_id={msg_id}")
        pow_resp2 = get_pow(token, session=http_session)
        cont = call_continue(token, session_id, msg_id,
                             pow_response=pow_resp2, http_session=http_session)
        last_status = ""
        process(cont)

    return {
        "text":                "".join(text_parts),
        "thinking":            "".join(thinking_parts),
        "finish_reason":       finish_reason,
        "session_id":          session_id,
        "response_message_id": msg_id,
    }
``

## File: ai-module\DeepSeek_Web\Dockerfile
``text
# Use the specified Python slim image
FROM python:3.11-slim

# Set environment variables to prevent Python from writing .pyc files and buffering stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set DEBIAN_FRONTEND to avoid annoying debconf warnings during apt-get
ENV DEBIAN_FRONTEND=noninteractive

# Install system dependencies required for Playwright/Chromium
# xvfb is included in case you need to wrap the execution in a virtual frame buffer
RUN apt-get update && apt-get install -y --no-install-recommends \
    libnss3 \
    libxss1 \
    libasound2 \
    libgbm-dev \
    libgtk-3-0 \
    xvfb \
    wget \
    gnupg \
    && rm -rf /var/lib/apt/lists/*

# Set the working directory
WORKDIR /app

# Copy dependencies file first to leverage Docker layer caching
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Install Playwright browser engine for Chromium
RUN playwright install chromium
# Optionally install additional dependencies playwright might need
RUN playwright install-deps chromium

# Copy the rest of the application code
COPY . .

# Expose the ports for both the server (5001) and gateway (8005)
EXPOSE 5001 8005
``

## File: ai-module\DeepSeek_Web\gptapi_gateway.py
``text
"""
GPT API Gateway — OpenAI-Compatible
A clean FastAPI proxy that sits in front of the DeepSeek Flask server (server.py).

Your other projects connect to this gateway as if it were the OpenAI API:
  GPTAPI_API_KEY=sk-my-gateway-key
  GPTAPI_MODEL=gpt-4o
  GPTAPI_BASE_URL=http://localhost:8005/v1
"""

import os
import sys

# ── Load .env manually (no python-dotenv dependency required) ──────────────
def _load_env():
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    if not os.path.exists(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            parts = line.split("=", 1)
            if len(parts) != 2:
                continue
            key, val = parts[0].strip(), parts[1].strip()
            if (val.startswith('"') and val.endswith('"')) or \
               (val.startswith("'") and val.endswith("'")):
                val = val[1:-1]
            os.environ.setdefault(key, val)

_load_env()

import json
import time
import uuid
import asyncio
import httpx
from typing import List, Optional, Dict, Any, AsyncIterator

from fastapi import FastAPI, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ============================================================
# CONFIG  (all overridable via .env)
# ============================================================

GPTAPI_API_KEY      = os.environ.get("GPTAPI_API_KEY", "sk-my-gateway-key")
GPTAPI_PORT         = int(os.environ.get("GPTAPI_PORT", "8005"))
DEEPSEEK_SERVER_URL = os.environ.get("DEEPSEEK_SERVER_URL", "http://localhost:5001")
DEEPSEEK_API_KEY    = os.environ.get("API_KEY", "sk-my-secret-key-1")

# Model name aliases — maps GPT/other names → DeepSeek model names
MODEL_ALIASES: Dict[str, str] = {
    # OpenAI GPT aliases
    "gpt-4o":            "deepseek-v4-flash",
    "gpt-4o-mini":       "deepseek-v4-flash",
    "gpt-4":             "deepseek-v4-flash",
    "gpt-4-turbo":       "deepseek-v4-flash",
    "gpt-3.5-turbo":     "deepseek-v4-flash",
    "o1":                "deepseek-reasoner",
    "o1-mini":           "deepseek-reasoner",
    "o3":                "deepseek-v4-pro",
    "o3-mini":           "deepseek-v4-pro",
    # Qwen aliases
    "qwen-plus":                  "deepseek-v4-flash",
    "qwen-turbo":                 "deepseek-v4-flash",
    "qwen-max":                   "deepseek-v4-pro",
    "qwen2.5-coder-32b-instruct": "deepseek-v4-flash",
    "qwen2.5-72b-instruct":       "deepseek-v4-pro",
}

AVAILABLE_MODELS = [
    "gpt-4o", "gpt-4o-mini", "gpt-4", "gpt-4-turbo", "gpt-3.5-turbo",
    "o1", "o1-mini", "o3", "o3-mini",
    "deepseek-v4-flash", "deepseek-v4-pro", "deepseek-chat",
    "deepseek-reasoner", "deepseek-r1", "deepseek-v3",
]

def resolve_model(model: str) -> str:
    """Map external model name → internal DeepSeek model name."""
    return MODEL_ALIASES.get(model.strip().lower(), model.strip())

# ============================================================
# FASTAPI APP
# ============================================================

app = FastAPI(
    title="GPT API Gateway",
    description="OpenAI-compatible API gateway that proxies to DeepSeek.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer(auto_error=False)

# ============================================================
# AUTH
# ============================================================

def verify_api_key(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
):
    """Validate the incoming Bearer token against GPTAPI_API_KEY."""
    token = credentials.credentials if credentials else None
    if not token or token != GPTAPI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"error": {"message": "Invalid API key.", "type": "invalid_request_error"}},
            headers={"WWW-Authenticate": "Bearer"},
        )
    return token

# ============================================================
# REQUEST / RESPONSE MODELS  (OpenAI spec)
# ============================================================

class ChatMessage(BaseModel):
    role: str
    content: Any  # str or list[dict] for vision

class ChatCompletionRequest(BaseModel):
    model: str
    messages: List[ChatMessage]
    temperature: Optional[float] = None
    stream: Optional[bool] = False
    max_tokens: Optional[int] = None
    top_p: Optional[float] = None
    # Pass-through for extra vendor fields (e.g. {"thinking": false})
    extra_body: Optional[Dict[str, Any]] = None

# ============================================================
# INTERNAL HELPERS
# ============================================================

def _build_upstream_payload(req: ChatCompletionRequest) -> Dict[str, Any]:
    """Convert the incoming request into a payload for server.py."""
    resolved = resolve_model(req.model)
    payload: Dict[str, Any] = {
        "model":    resolved,
        "messages": [m.model_dump() for m in req.messages],
        "stream":   req.stream or False,
    }
    if req.temperature is not None:
        payload["temperature"] = req.temperature
    if req.max_tokens is not None:
        payload["max_tokens"] = req.max_tokens
    if req.top_p is not None:
        payload["top_p"] = req.top_p
    # Merge extra_body fields at top level (e.g. thinking flag)
    if req.extra_body:
        payload.update(req.extra_body)
    return payload

def _upstream_headers() -> Dict[str, str]:
    return {
        "Authorization": f"Bearer {DEEPSEEK_API_KEY}",
        "Content-Type":  "application/json",
    }

async def _stream_proxy(url: str, payload: dict) -> AsyncIterator[str]:
    """Async generator that forwards SSE chunks from server.py to the caller."""
    async with httpx.AsyncClient(timeout=None) as client:
        async with client.stream(
            "POST", url, json=payload, headers=_upstream_headers()
        ) as resp:
            resp.raise_for_status()
            async for line in resp.aiter_lines():
                if line:
                    yield line + "\n"
            yield "\n"  # final blank line

# ============================================================
# ROUTES
# ============================================================

@app.get("/health", tags=["Utility"])
@app.get("/healthz", tags=["Utility"])
def health_check():
    return {"status": "ok", "gateway": "GPT API Gateway", "upstream": DEEPSEEK_SERVER_URL}


@app.get("/v1/models", tags=["Models"])
@app.get("/models", tags=["Models"])
def list_models(_: str = Depends(verify_api_key)):
    """Return the list of available model IDs (OpenAI format)."""
    now = int(time.time())
    data = [
        {"id": m, "object": "model", "created": now, "owned_by": "gptapi-gateway"}
        for m in AVAILABLE_MODELS
    ]
    return {"object": "list", "data": data}


@app.post("/v1/chat/completions", tags=["Chat"])
@app.post("/chat/completions", tags=["Chat"])
async def chat_completions(
    req: ChatCompletionRequest,
    _: str = Depends(verify_api_key),
):
    """
    OpenAI-compatible chat completions endpoint.
    Forwards to the DeepSeek server and returns the response.
    Supports both stream=True and stream=False.
    """
    upstream_url = f"{DEEPSEEK_SERVER_URL}/v1/chat/completions"
    payload = _build_upstream_payload(req)

    # ── STREAMING ──────────────────────────────────────────────
    if req.stream:
        return StreamingResponse(
            _stream_proxy(upstream_url, payload),
            media_type="text/event-stream",
            headers={
                "Cache-Control":     "no-cache",
                "X-Accel-Buffering": "no",
                "Connection":        "keep-alive",
            },
        )

    # ── NON-STREAMING ──────────────────────────────────────────
    async with httpx.AsyncClient(timeout=120.0) as client:
        try:
            resp = await client.post(
                upstream_url, json=payload, headers=_upstream_headers()
            )
            resp.raise_for_status()
            return resp.json()

        except httpx.HTTPStatusError as exc:
            raise HTTPException(
                status_code=exc.response.status_code,
                detail=f"DeepSeek server error: {exc.response.text}",
            )
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=503,
                detail=(
                    f"Cannot reach DeepSeek server at {DEEPSEEK_SERVER_URL}. "
                    f"Is server.py running? ({exc})"
                ),
            )

# ============================================================
# MAIN
# ============================================================

if __name__ == "__main__":
    import uvicorn

    host = os.environ.get("HOST", "0.0.0.0")
    display_host = "localhost" if host == "0.0.0.0" else host

    print("=" * 55)
    print("  GPT API Gateway — OpenAI Compatible")
    print("=" * 55)
    print(f"  Base URL  : http://{display_host}:{GPTAPI_PORT}/v1")
    print(f"  API Key   : {GPTAPI_API_KEY}")
    print(f"  Models    : http://{display_host}:{GPTAPI_PORT}/v1/models")
    print(f"  Docs      : http://{display_host}:{GPTAPI_PORT}/docs")
    print(f"  Upstream  : {DEEPSEEK_SERVER_URL}")
    print("=" * 55)
    print("  Connect your project with:")
    print(f"    GPTAPI_API_KEY   = {GPTAPI_API_KEY}")
    print(f"    GPTAPI_BASE_URL  = http://{display_host}:{GPTAPI_PORT}/v1")
    print(f"    GPTAPI_MODEL     = gpt-4o")
    print("=" * 55)

    uvicorn.run("gptapi_gateway:app", host=host, port=GPTAPI_PORT, reload=True)
``

## File: ai-module\DeepSeek_Web\HuongDan.md
``text
# Hướng dẫn sử dụng project DeepSeek -> OpenAI-compatible gateway

Tài liệu này hướng dẫn cách chạy toàn bộ hệ thống và dùng gateway GPT API Gateway (file gptapi_gateway.py).

## 1. Tổng quan

Dự án gồm 2 tầng chính:

1. DeepSeek bridge server
   - File: server.py
   - Dùng để kết nối DeepSeek qua browser automation và expose API tương thích OpenAI.

2. GPT API Gateway
   - File: gptapi_gateway.py
   - Là lớp proxy OpenAI-compatible, giúp các client như Cline, Roo Code, Qwen Companion, hoặc ứng dụng riêng có thể gọi bằng format chuẩn OpenAI.

---

## 2. Yêu cầu hệ thống

- Python 3.8+
- Windows / Linux / macOS
- Có thể cần trình duyệt Chromium cho cloakbrowser

---

## 3. Cài đặt

Vào thư mục project rồi cài dependencies:

```bash
pip install -r requirements.txt
```

Nếu chưa có cloakbrowser, cần tải và giải nén vào thư mục phù hợp theo hướng dẫn trong README. Đây là bước bắt buộc vì server dùng browser automation để đăng nhập DeepSeek.

---

## 4. Cấu hình file .env

Tạo hoặc chỉnh file .env ở thư mục gốc.

Ví dụ mẫu:

```env
# DeepSeek account
DEEPSEEK_EMAIL=your_email@gmail.com
DEEPSEEK_PASSWORD=your_password_here

# Hoặc dùng nhiều account ngăn cách bằng dấu phẩy
# DEEPSEEK_ACCOUNTS=email1@gmail.com:pass1,email2@gmail.com:pass2

# API key cho server.py
API_KEY=sk-my-secret-key-1

# Cấu hình cho server.py
PORT=5001
HOST=0.0.0.0

# Cấu hình cho gptapi_gateway.py
GPTAPI_API_KEY=sk-my-gateway-key
GPTAPI_PORT=8005
DEEPSEEK_SERVER_URL=http://localhost:5001
```

> Nếu bạn chỉ dùng gateway, vẫn cần server.py đang chạy vì gateway sẽ proxy sang server.py.

---

## 5. Chạy server chính (DeepSeek bridge)

Mở terminal ở thư mục project rồi chạy:

```bash
python server.py
```

Nếu chạy thành công, bạn sẽ thấy log như:

- `[auth] Login OK`
- server đang lắng nghe trên cổng 5001

Server này sẽ expose endpoint:

- `http://localhost:5001/v1/chat/completions`
- `http://localhost:5001/health`

---

## 6. Chạy GPT API Gateway

Mở terminal thứ hai ở thư mục project:

```bash
python gptapi_gateway.py
```

Gateway sẽ chạy mặc định trên:

- `http://localhost:8005/v1`
- Docs Swagger: `http://localhost:8005/docs`

### Endpoint chính của gateway

- `GET /health`
- `GET /v1/models`
- `POST /v1/chat/completions`

---

## 7. Test gateway bằng curl

### 7.1 Kiểm tra health

```bash
curl http://localhost:8005/health
```

Kết quả mong đợi:

```json
{"status":"ok","gateway":"GPT API Gateway","upstream":"http://localhost:5001"}
```

### 7.2 Lấy danh sách model

```bash
curl -H "Authorization: Bearer sk-my-gateway-key" http://localhost:8005/v1/models
```

### 7.3 Gọi chat completion

```bash
curl -X POST http://localhost:8005/v1/chat/completions \
  -H "Authorization: Bearer sk-my-gateway-key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "Xin chào, viết một câu ngắn bằng tiếng Việt"}],
    "stream": false
  }'
```

### 7.4 Gọi streaming

```bash
curl -X POST http://localhost:8005/v1/chat/completions \
  -H "Authorization: Bearer sk-my-gateway-key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "Viết một đoạn văn ngắn"}],
    "stream": true
  }'
```

---

## 8. Dùng gateway trong các tool/agent

Nếu bạn dùng Cline, Roo Code, Qwen Companion hoặc app riêng, cấu hình như sau:

- Provider: OpenAI Compatible / Custom Provider
- Base URL: `http://localhost:8005/v1`
- API Key: `sk-my-gateway-key`
- Model: `gpt-4o`

Ví dụ cho các tool hỗ trợ OpenAI-compatible API.

---

## 9. Model name có thể dùng

Gateway hỗ trợ alias model như sau:

- `gpt-4o`
- `gpt-4o-mini`
- `gpt-4`
- `gpt-4-turbo`
- `gpt-3.5-turbo`
- `o1`
- `o1-mini`
- `o3`
- `o3-mini`
- `deepseek-v4-flash`
- `deepseek-v4-pro`
- `deepseek-chat`
- `deepseek-reasoner`
- `deepseek-r1`
- `deepseek-v3`

Gateway sẽ tự map model ngoài sang model DeepSeek bên trong.

---

## 10. Khởi động theo đúng thứ tự

Để tránh lỗi, nên chạy theo thứ tự:

1. Cài dependency
2. Cấu hình .env
3. Chạy server.py
4. Chạy gptapi_gateway.py
5. Test bằng curl hoặc Swagger UI

---

## 11. Các lỗi thường gặp

### Lỗi: `ModuleNotFoundError`

```bash
pip install -r requirements.txt
```

### Lỗi: không kết nối được tới server.py

- Kiểm tra server.py đã chạy chưa
- Kiểm tra `DEEPSEEK_SERVER_URL=http://localhost:5001`
- Kiểm tra cổng 5001 không bị chiếm

### Lỗi: API key không hợp lệ

- Kiểm tra `Authorization: Bearer ...`
- Kiểm tra `GPTAPI_API_KEY` trong .env và giá trị gửi lên phải khớp

### Lỗi: cloakbrowser / browser không chạy

- Kiểm tra thư mục cloakbrowser đã được giải nén đúng đường dẫn
- Kiểm tra file Chromium/Chrome tồn tại

### Lỗi: port đã được sử dụng

Thay đổi port trong .env:

```env
GPTAPI_PORT=8006
PORT=5002
```

---

## 12. Nếu bạn muốn dùng gateway riêng cho app của mình

Ví dụ code Python gọi gateway:

```python
import requests

url = "http://localhost:8005/v1/chat/completions"
headers = {
    "Authorization": "Bearer sk-my-gateway-key",
    "Content-Type": "application/json",
}
data = {
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "Hello"}],
    "stream": False,
}

resp = requests.post(url, headers=headers, json=data)
print(resp.json())
```

---

## 13. Ghi chú

- Đây là project bridge, không phải dịch vụ DeepSeek chính thức.
- Nếu tài khoản DeepSeek bị giới hạn hoặc server bị chặn, bạn cần kiểm tra lại cấu hình và môi trường browser.
- Nếu cần, có thể mở thêm endpoint hoặc điều chỉnh cho phù hợp với app của bạn.
``

## File: ai-module\DeepSeek_Web\meejob_gateway.py
``text
import time
import uuid
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="Meejob API Gateway", version="1.0.0")

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# --- Security ---
def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    # In a real scenario, validate against a DB or environment variable
    # For now, let's just accept any token or a specific dummy one
    token = credentials.credentials
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return token

# --- Pydantic Models for OpenAI Spec ---
class ChatMessage(BaseModel):
    role: str
    content: str

class ChatCompletionRequest(BaseModel):
    model: str
    messages: List[ChatMessage]
    extra_body: Optional[Dict[str, Any]] = None
    temperature: Optional[float] = 1.0
    stream: Optional[bool] = False

class ChatCompletionResponseChoiceMessage(BaseModel):
    role: str
    content: str

class ChatCompletionResponseChoice(BaseModel):
    index: int
    message: ChatCompletionResponseChoiceMessage
    finish_reason: str

class ChatCompletionUsage(BaseModel):
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int

class ChatCompletionResponse(BaseModel):
    id: str
    object: str = "chat.completion"
    created: int
    model: str
    choices: List[ChatCompletionResponseChoice]
    usage: ChatCompletionUsage

# --- Routes ---
@app.get("/health")
def health_check():
    return {"status": "ok"}

import httpx

@app.post("/v1/chat/completions")
async def create_chat_completion(
    request: ChatCompletionRequest,
    token: str = Depends(verify_token)
):
    """
    Proxy implementation that forwards requests to DeepSeek Flask Server on port 5001.
    """
    deepseek_url = "http://localhost:5001/v1/chat/completions"
    
    # Convert Pydantic model back to a dictionary payload
    payload = request.model_dump(exclude_none=True)
    
    # The internal Flask server expects the secret key configured in its .env
    headers = {
        "Authorization": "Bearer sk-my-secret-key-1",
        "Content-Type": "application/json"
    }
    
    # Make the async request to the Flask server
    async with httpx.AsyncClient(timeout=120.0) as client:
        try:
            response = await client.post(deepseek_url, json=payload, headers=headers)
            response.raise_for_status()
            
            # Return the exact response from DeepSeek directly to the client
            return response.json()
            
        except httpx.HTTPStatusError as exc:
            raise HTTPException(
                status_code=exc.response.status_code, 
                detail=f"DeepSeek Server Error: {exc.response.text}"
            )
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=503, 
                detail=f"Failed to connect to DeepSeek server at port 5001. Is it running? Error: {exc}"
            )

if __name__ == "__main__":
    import uvicorn
    # Run via script: python meejob_gateway.py
    uvicorn.run("meejob_gateway:app", host="0.0.0.0", port=8000, reload=True)
``

## File: ai-module\DeepSeek_Web\pow_solver.py
``text

import struct
import base64
import json

# ===== Keccak constants =====
RC = [
    0x0000000000000001, 0x0000000000008082, 0x800000000000808A, 0x8000000080008000,
    0x000000000000808B, 0x0000000080000001, 0x8000000080008081, 0x8000000000008009,
    0x000000000000008A, 0x0000000000000088, 0x0000000080008009, 0x000000008000000A,
    0x000000008000808B, 0x800000000000008B, 0x8000000000008089, 0x8000000000008003,
    0x8000000000008002, 0x8000000000000080, 0x000000000000800A, 0x800000008000000A,
    0x8000000080008081, 0x8000000000008080, 0x0000000080000001, 0x8000000080008008,
]

MASK64 = 0xFFFFFFFFFFFFFFFF

def rotl64(v, k):
    return ((v << k) | (v >> (64 - k))) & MASK64

def keccak_f23(s):
    """Keccak-f[1600] chạy rounds 1..23 (bỏ round 0)"""
    a = list(s)
    for r in range(1, 24):
        # Theta
        c = [a[x] ^ a[x+5] ^ a[x+10] ^ a[x+15] ^ a[x+20] for x in range(5)]
        d = [c[(x-1)%5] ^ rotl64(c[(x+1)%5], 1) for x in range(5)]
        a = [a[i] ^ d[i % 5] for i in range(25)]

        # Rho + Pi
        OFFSETS = [
            0,  1, 62, 28, 27,
            36, 44,  6, 55, 20,
             3, 10, 43, 25, 39,
            41, 45, 15, 21,  8,
            18,  2, 61, 56, 14,
        ]
        PI_MAP = [
            0, 10, 20,  5, 15,
            16,  1, 11, 21,  6,
             7, 17,  2, 12, 22,
            23,  8, 18,  3, 13,
            14, 24,  9, 19,  4,
        ]
        b = [0] * 25
        for i in range(25):
            b[PI_MAP[i]] = rotl64(a[i], OFFSETS[i])

        # Chi
        for x in range(5):
            for y in range(5):
                i = x + 5*y
                a[i] = b[i] ^ ((~b[(x+1)%5 + 5*y]) & b[(x+2)%5 + 5*y]) & MASK64

        # Iota
        a[0] ^= RC[r]
        a[0] &= MASK64

    return a

def deepseek_hash_v1(data: bytes) -> bytes:
    """
    DeepSeekHashV1: SHA3-256 variant, skip round 0
    Rate = 136 bytes (SHA3-256 rate)
    """
    rate = 136
    s = [0] * 25

    off = 0
    while off + rate <= len(data):
        block = data[off:off+rate]
        for i in range(rate // 8):
            word = struct.unpack_from('<Q', block, i*8)[0]
            s[i] ^= word
        s = keccak_f23(s)
        off += rate

    # Padding
    final = bytearray(rate)
    tail = data[off:]
    final[:len(tail)] = tail
    final[len(tail)] = 0x06
    final[rate-1] |= 0x80

    for i in range(rate // 8):
        word = struct.unpack_from('<Q', bytes(final), i*8)[0]
        s[i] ^= word
    s = keccak_f23(s)

    # Output 32 bytes
    out = bytearray(32)
    struct.pack_into('<Q', out, 0,  s[0])
    struct.pack_into('<Q', out, 8,  s[1])
    struct.pack_into('<Q', out, 16, s[2])
    struct.pack_into('<Q', out, 24, s[3])
    return bytes(out)


def solve_pow(challenge_hex: str, salt: str, expire_at: int, difficulty: int) -> int:
    """
    Tìm nonce n trong [0, difficulty) sao cho:
    DeepSeekHashV1(f"{salt}_{expire_at}_{n}") == bytes.fromhex(challenge_hex)
    """
    if len(challenge_hex) != 64:
        raise ValueError("challenge phải là 64 ký tự hex")

    target = bytes.fromhex(challenge_hex)
    prefix = f"{salt}_{expire_at}_".encode()

    for n in range(difficulty):
        data = prefix + str(n).encode()
        result = deepseek_hash_v1(data)
        if result == target:
            return n

    raise ValueError(f"Không tìm thấy solution trong {difficulty} bước")


def build_pow_header(challenge: dict, answer: int) -> str:
    """
    Tạo header x-ds-pow-response = base64(JSON({...}))
    """
    payload = {
        "algorithm":   challenge["algorithm"],
        "challenge":   challenge["challenge"],
        "salt":        challenge["salt"],
        "answer":      answer,
        "signature":   challenge["signature"],
        "target_path": challenge["target_path"],
    }
    json_bytes = json.dumps(payload, separators=(',', ':')).encode()
    return base64.b64encode(json_bytes).decode()


def solve_challenge(challenge: dict) -> str:
    """
    End-to-end: nhận challenge dict → trả về x-ds-pow-response header value
    """
    algo = challenge.get("algorithm", "")
    if algo != "DeepSeekHashV1":
        raise ValueError(f"Unsupported algorithm: {algo}")

    difficulty = int(challenge.get("difficulty", 144000))
    answer = solve_pow(
        challenge["challenge"],
        challenge["salt"],
        int(challenge["expire_at"]),
        difficulty
    )
    return build_pow_header(challenge, answer)
``

## File: ai-module\DeepSeek_Web\README.md
``text
# 🚀 DeepSeek Web-to-API Bridge (Python)

[![Python Version](https://img.shields.io/badge/python-3.8%2B-blue.svg)](https://www.python.org/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-windows%20%7C%20linux%20%7C%20macos-lightgrey.svg)]()

Dự án cầu nối trung gian chuyển đổi giao diện web của **DeepSeek Chat** thành chuẩn API tương thích hoàn toàn với **OpenAI (API Endpoint)**. Dự án được tối ưu hóa đặc biệt dành cho các AI Agent (Cline, Roo Code, Qwen Companion...) chạy ổn định trên máy cá nhân mà không lo bị chặn bởi Cloudflare.

---

## ✨ Tính Năng Nổi Bật

- 🥷 **Bypass Cloudflare & Bot-Detection**: Sử dụng `cloakbrowser` (Playwright) mô phỏng vân tay trình duyệt thật (Chrome/Windows), vượt qua mọi chốt chặn bot.
- 🔄 **Xoay Vòng Nhiều Tài Khoản (Account Rotation)**: Tự động xoay vòng nhiều tài khoản cấu hình qua file `.env` bằng thuật toán Round-robin để tránh dính giới hạn cuộc gọi (Rate Limit).
- 🛠️ **Tự Động Đăng Nhập Lại (Auto-Recovery)**: Phát hiện và tự động đăng nhập lại khi token/phiên làm việc của DeepSeek hết hạn mà không làm gián đoạn Agent.
- ⚙️ **Cấu Hình Tiện Lợi**: Quản lý thông qua file cấu hình môi trường `.env` an toàn và trực quan.

---

## 🛠️ Hướng Dẫn Cài Đặt Chi Tiết

### Bước 1: Cài đặt thư viện Python
Mở Terminal tại thư mục dự án và cài đặt các thư viện cần thiết:
```bash
pip install -r requirements.txt
```

### Bước 2: Tải xuống Trình duyệt CloakBrowser (Bắt buộc)
Do thư viện cần một trình duyệt Chromium tùy chỉnh vân tay đặc biệt để vượt qua Cloudflare, bạn cần tải gói zip này:
- 🔗 **Link tải trực tiếp (cho Windows 64-bit)**: [cloakbrowser-windows-x64.zip](https://github.com/CloakHQ/cloakbrowser/releases/download/chromium-v146.0.7680.177.5/cloakbrowser-windows-x64.zip)

#### Cách cài đặt thủ công:
Sau khi tải xuống, bạn hãy giải nén toàn bộ nội dung trong file zip vào đường dẫn thư mục sau trên máy tính của bạn:
- **Windows**: `C:\Users\<Tên_User_Của_Bạn>\.cloakbrowser\chromium-146.0.7680.177.5\`
*(Đảm bảo file `chrome.exe` nằm trực tiếp ngay trong thư mục `chromium-146.0.7680.177.5`)*

---

### Bước 3: Cấu hình File `.env`
1. Copy file `.env.example` thành file `.env`
2. Mở file `.env` lên và điền cấu hình tài khoản DeepSeek của bạn:

```ini
# Đăng nhập 1 tài khoản mặc định
DEEPSEEK_EMAIL=your_email@gmail.com
DEEPSEEK_PASSWORD=your_password_here

# HOẶC xoay vòng nhiều tài khoản cùng lúc (ngăn cách bằng dấu phẩy)
# DEEPSEEK_ACCOUNTS=email1@gmail.com:pass1,email2@gmail.com:pass2

# Cấu hình API kết nối
API_KEY=sk-my-secret-key-1
PORT=5001
HOST=0.0.0.0
```

---

## 🚀 Cách Sử Dụng

### 1. Khởi chạy Server trung gian:
Chạy lệnh sau tại thư mục dự án để kích hoạt Flask API Server:
```bash
python server.py
```
Khi hiển thị thông báo `[auth] Login OK` và Server chạy ở cổng `5001` là bạn đã cấu hình thành công!

### 2. Cấu hình trên các AI Agent (Cline, Roo Code...):
Truyền các tham số sau vào phần cấu hình của Agent để liên kết:
- **Provider (Nhà cung cấp)**: Chọn `OpenAI Compatible` (hoặc `Custom Provider`)
- **Base URL**: `http://localhost:5001/v1`
- **API Key**: `sk-my-secret-key-1` *(hoặc key bạn tự đặt trong file `.env`)*
- **Model ID**: `deepseek-v4-flash` *(hoặc mô hình nâng cao `deepseek-v4-pro`)*

---

## ⚠️ Miễn Trừ Trách Nhiệm

Dự án này được viết ra nhằm mục đích học tập, nghiên cứu cá nhân và tìm hiểu cơ chế hoạt động của API. Tác giả không chịu trách nhiệm cho bất kỳ vấn đề nào liên quan đến tài khoản của bạn trên nền tảng gốc.
``

## File: ai-module\DeepSeek_Web\requirements.txt
``text
flask>=3.0.0
cloakbrowser>=0.3.30
fastapi
uvicorn
pydantic
openai
``

## File: ai-module\DeepSeek_Web\server.py
``text
"""
DeepSeek API Server - OpenAI Compatible
Flask WSGI server (không dùng asyncio, không conflict với cloakbrowser)
"""

import sys
import os

# Force UTF-8 encoding for stdout and stderr on Windows to avoid UnicodeEncodeError
if sys.platform.startswith('win'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except AttributeError:
        pass

def load_env():
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#"):
                    continue
                parts = line.split("=", 1)
                if len(parts) == 2:
                    key = parts[0].strip()
                    val = parts[1].strip()
                    if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
                        val = val[1:-1]
                    os.environ[key] = val

load_env()

import json
import time
import uuid
import threading
from flask import Flask, request, Response, jsonify

from deepseek_client import (
    login, create_session, get_pow,
    call_completion, call_continue,
    delete_session, parse_sse_lines,
    collect_response, make_session, get_model_type,
)

# ============================================================
# CONFIG
# ============================================================

VALID_API_KEYS = {
    os.environ.get("API_KEY", "sk-my-secret-key-1"),
}

ACCOUNTS = []
accounts_env = os.environ.get("DEEPSEEK_ACCOUNTS", "")
if accounts_env:
    for acc_str in accounts_env.split(","):
        acc_str = acc_str.strip()
        if ":" in acc_str:
            parts = acc_str.split(":", 1)
            ACCOUNTS.append({
                "email": parts[0].strip(),
                "password": parts[1].strip(),
                "token": None
            })

if not ACCOUNTS:
    email = os.environ.get("DEEPSEEK_EMAIL", "").strip()
    password = os.environ.get("DEEPSEEK_PASSWORD", "").strip()
    if not email or not password:
        raise ValueError("LỖI: Chưa cấu hình DEEPSEEK_EMAIL hoặc DEEPSEEK_PASSWORD trong file .env!")
    ACCOUNTS.append({
        "email":    email,
        "password": password,
        "token":    None,
    })

AVAILABLE_MODELS = [
    "deepseek-v4-flash",
    "deepseek-v4-pro",
    "deepseek-chat",
    "deepseek-reasoner",
    "deepseek-r1",
    "deepseek-v3",
    # Qwen aliases (cho Qwen Code Companion)
    "qwen-plus",
    "qwen-max",
    "qwen-turbo",
    "qwen2.5-coder-32b-instruct",
    "qwen2.5-72b-instruct",
]

MODEL_ALIASES = {
    # OpenAI aliases
    "gpt-4o":        "deepseek-v4-flash",
    "gpt-4":         "deepseek-v4-flash",
    "gpt-3.5-turbo": "deepseek-v4-flash",
    "o3":            "deepseek-v4-pro",
    "o1":            "deepseek-reasoner",
    # Qwen Code Companion aliases → DeepSeek models
    "qwen-plus":                     "deepseek-v4-flash",
    "qwen-turbo":                    "deepseek-v4-flash",
    "qwen-max":                      "deepseek-v4-pro",
    "qwen2.5-coder-32b-instruct":    "deepseek-v4-flash",
    "qwen2.5-72b-instruct":          "deepseek-v4-pro",
    "qwen2.5-coder-7b-instruct":     "deepseek-v4-flash",
    "qwen-coder-plus":               "deepseek-v4-flash",
    "qwen-coder-turbo":              "deepseek-v4-flash",
    "qwen-long":                     "deepseek-v4-pro",
}

# ============================================================
# TOKEN MANAGER
# ============================================================

_account_lock = threading.Lock()
_current_account_index = 0

def get_active_token() -> str:
    global _current_account_index
    with _account_lock:
        if not ACCOUNTS:
            raise RuntimeError("Không có tài khoản DeepSeek nào được cấu hình!")
            
        for _ in range(len(ACCOUNTS)):
            acc = ACCOUNTS[_current_account_index]
            if not acc.get("token"):
                try:
                    print(f"[auth] Đang login tài khoản #{_current_account_index + 1}: {acc.get('email')}")
                    token = login(
                        email=acc.get("email"),
                        password=acc.get("password")
                    )
                    acc["token"] = token
                    print(f"[auth] Login OK cho tài khoản #{_current_account_index + 1}: {token[:20]}...")
                except Exception as e:
                    print(f"[auth] Tài khoản #{_current_account_index + 1} ({acc.get('email')}) đăng nhập lỗi: {e}")
                    # Chuyển sang tài khoản tiếp theo nếu tài khoản này lỗi đăng nhập
                    _current_account_index = (_current_account_index + 1) % len(ACCOUNTS)
                    continue
            
            token = acc["token"]
            # Xoay vòng tài khoản cho lần gọi tiếp theo
            _current_account_index = (_current_account_index + 1) % len(ACCOUNTS)
            return token
            
        raise RuntimeError("Tất cả các tài khoản DeepSeek được cấu hình đều đăng nhập thất bại!")

def invalidate_token(token: str = None):
    with _account_lock:
        if token:
            for acc in ACCOUNTS:
                if acc.get("token") == token:
                    print(f"[auth] Invalidate token của tài khoản: {acc.get('email')}")
                    acc["token"] = None
                    break
        else:
            for acc in ACCOUNTS:
                acc["token"] = None

# ============================================================
# FLASK APP
# ============================================================

app = Flask(__name__)

# CORS support for web clients
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

# ============================================================
# AUTH
# ============================================================

def get_caller_key():
    auth = request.headers.get("Authorization", "")
    if auth.lower().startswith("bearer "):
        key = auth[7:].strip()
        if key:
            return key
    key = request.headers.get("X-Api-Key", "").strip()
    if key:
        return key
    return None

def require_auth():
    key = get_caller_key()
    if not key:
        return jsonify({"error": {"message": "Missing API key", "type": "invalid_request_error"}}), 401
    if VALID_API_KEYS and key not in VALID_API_KEYS:
        return jsonify({"error": {"message": "Invalid API key", "type": "invalid_request_error"}}), 401
    return None

# ============================================================
# PROMPT BUILDER
# ============================================================

def build_prompt(messages: list) -> str:
    parts = []
    for msg in messages:
        role    = msg.get("role", "user")
        content = msg.get("content", "")

        if isinstance(content, list):
            texts = [
                item.get("text", "")
                for item in content
                if isinstance(item, dict) and item.get("type") == "text"
            ]
            content = "\n".join(texts)
        elif not isinstance(content, str):
            content = str(content)

        if role == "system":
            parts.append(f"<system>\n{content}\n</system>")
        elif role == "user":
            parts.append(f"Human: {content}")
        elif role == "assistant":
            parts.append(f"Assistant: {content}")

    parts.append("Assistant:")
    return "\n\n".join(parts)

def resolve_model(model: str) -> str:
    return MODEL_ALIASES.get(model.strip().lower(), model.strip())

# ============================================================
# SSE CHUNK FORMATTER
# ============================================================

def make_chunk(completion_id: str, model: str, delta: dict,
               finish_reason=None) -> str:
    obj = {
        "id":      completion_id,
        "object":  "chat.completion.chunk",
        "created": int(time.time()),
        "model":   model,
        "choices": [{
            "index":         0,
            "delta":         delta,
            "finish_reason": finish_reason,
        }],
    }
    return f"data: {json.dumps(obj)}\n\n"

# ============================================================
# STREAM GENERATOR
# ============================================================

def stream_generator(token: str, prompt: str, model: str,
                     thinking_enabled: bool, completion_id: str):
    """Generator yield SSE strings theo OpenAI format"""

    sess = make_session()
    yield make_chunk(completion_id, model, {"role": "assistant", "content": ""})

    session_id     = None
    msg_id         = 0
    last_status    = ""

    try:
        session_id = create_session(token, session=sess)
        pow_resp   = get_pow(token, session=sess)

        lines = call_completion(
            token=token, session_id=session_id, prompt=prompt,
            model=model, thinking=thinking_enabled,
            pow_response=pow_resp, http_session=sess,
        )

        def consume(lines_gen):
            nonlocal msg_id, last_status
            for chunk in parse_sse_lines(lines_gen):
                if chunk.get("response_message_id"):
                    msg_id = int(chunk["response_message_id"])

                p = chunk.get("p", "")
                v = chunk.get("v")

                if "status" in p and isinstance(v, str):
                    last_status = v
                if "auto_continue" in p and v is True:
                    last_status = "AUTO_CONTINUE"

                if isinstance(v, str) and "content" in p:
                    if "thinking" in p.lower():
                        yield make_chunk(completion_id, model, {"content": v})
                    else:
                        yield make_chunk(completion_id, model, {"content": v})

        yield from consume(lines)

        # Auto-continue
        for rnd in range(8):
            if last_status.upper() not in ("INCOMPLETE", "AUTO_CONTINUE"):
                break
            if msg_id <= 0:
                break
            print(f"[auto_continue] round {rnd+1}, msg_id={msg_id}")
            pow2 = get_pow(token, session=sess)
            cont = call_continue(token, session_id, msg_id,
                                 pow_response=pow2, http_session=sess)
            last_status = ""
            yield from consume(cont)

        yield make_chunk(completion_id, model, {}, finish_reason="stop")
        yield "data: [DONE]\n\n"

    except Exception as e:
        invalidate_token(token)
        err = {"error": {"type": "api_error", "message": str(e)}}
        yield f"data: {json.dumps(err)}\n\n"
    finally:
        # Giữ lại lịch sử chat trên DeepSeek, không xóa session
        # if session_id:
        #     delete_session(token, session_id, http_session=sess)
        pass

# ============================================================
# ROUTES
# ============================================================

@app.get("/healthz")
@app.get("/readyz")
def health():
    return jsonify({"status": "ok"})


@app.get("/v1/models")
@app.get("/models")
def list_models():
    err = require_auth()
    if err:
        return err
    data = [
        {"id": m, "object": "model", "created": 1700000000, "owned_by": "deepseek"}
        for m in AVAILABLE_MODELS
    ]
    return jsonify({"object": "list", "data": data})


@app.post("/v1/chat/completions")
@app.post("/chat/completions")
def chat_completions():
    err = require_auth()
    if err:
        return err

    body = request.get_json(force=True, silent=True) or {}
    model   = resolve_model(body.get("model", "deepseek-v4-flash"))
    msgs    = body.get("messages", [])
    stream  = bool(body.get("stream", False))
    thinking_flag = body.get("thinking", None)

    if not msgs:
        return jsonify({"error": {"message": "messages required"}}), 400

    prompt = build_prompt(msgs)

    thinking_enabled = bool(thinking_flag) if thinking_flag is not None \
                       else (get_model_type(model) == "reasoner")

    completion_id = f"chatcmpl-{uuid.uuid4().hex[:24]}"

    try:
        token = get_active_token()
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": {"message": f"Auth failed: {e}"}}), 500

    # ── STREAM MODE ──
    if stream:
        return Response(
            stream_generator(token, prompt, model, thinking_enabled, completion_id),
            mimetype="text/event-stream",
            headers={
                "Cache-Control":    "no-cache",
                "X-Accel-Buffering": "no",
                "Connection":       "keep-alive",
            },
        )

    # ── NON-STREAM MODE ──
    sess       = make_session()
    session_id = None
    try:
        session_id = create_session(token, session=sess)
        result = collect_response(
            token=token, session_id=session_id, prompt=prompt,
            model=model, thinking=thinking_enabled, http_session=sess,
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        invalidate_token(token)
        return jsonify({"error": {"message": str(e)}}), 500
    finally:
        # Giữ lại lịch sử chat trên DeepSeek, không xóa session
        # if session_id:
        #     delete_session(token, session_id, http_session=sess)
        pass

    prompt_tokens     = len(prompt) // 4
    completion_tokens = len(result.get("text", "")) // 4

    resp = {
        "id":      completion_id,
        "object":  "chat.completion",
        "created": int(time.time()),
        "model":   model,
        "choices": [{
            "index":         0,
            "message":       {"role": "assistant", "content": result.get("text", "")},
            "finish_reason": result.get("finish_reason", "stop"),
        }],
        "usage": {
            "prompt_tokens":     prompt_tokens,
            "completion_tokens": completion_tokens,
            "total_tokens":      prompt_tokens + completion_tokens,
        },
    }
    if result.get("thinking"):
        resp["choices"][0]["message"]["thinking"] = result["thinking"]

    return jsonify(resp)


# ============================================================
# MAIN
# ============================================================

if __name__ == "__main__":
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "5001"))
    api_key = os.environ.get("API_KEY", "sk-my-secret-key-1")

    print("=" * 50)
    print("DeepSeek API Bridge (Flask) - OpenAI Compatible")
    print("=" * 50)
    print(f"Endpoint: http://{host if host != '0.0.0.0' else 'localhost'}:{port}/v1/chat/completions")
    print(f"Models:   http://{host if host != '0.0.0.0' else 'localhost'}:{port}/v1/models")
    print(f"API Key:  {api_key}")
    print("=" * 50)
    print("[Qwen Code Companion] Custom Provider settings:")
    print(f"  API Base URL : http://{host if host != '0.0.0.0' else 'localhost'}:{port}/v1")
    print(f"  API Key      : {api_key}")
    print("  Model        : qwen-plus  (hoặc deepseek-v4-flash)")
    print("=" * 50)
    print("[info] Khởi động trình duyệt và đăng nhập DeepSeek tự động trong nền...")
    threading.Thread(target=get_active_token, daemon=True).start()
    print("=" * 50)

    # Flask threaded=True: mỗi request chạy trong thread riêng
    # Không dùng asyncio → không conflict với cloakbrowser
    app.run(
        host=host,
        port=port,
        threaded=True,
        debug=False,
    )
``

## File: ai-module\DeepSeek_Web\test_client.py
``text
import sys
import os

# Force UTF-8 encoding for stdout and stderr on Windows to avoid UnicodeEncodeError
if sys.platform.startswith('win'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except AttributeError:
        pass

from deepseek_client import login, create_session, collect_response, delete_session

def load_env():
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#"):
                    continue
                parts = line.split("=", 1)
                if len(parts) == 2:
                    key = parts[0].strip()
                    val = parts[1].strip()
                    if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
                        val = val[1:-1]
                    os.environ[key] = val

load_env()

EMAIL    = os.environ.get("DEEPSEEK_EMAIL", "")
PASSWORD = os.environ.get("DEEPSEEK_PASSWORD", "")

def test():
    print("=== TEST DEEPSEEK CLIENT ===\n")

    # 1. Login
    print("[1] Đang login...")
    token = login(email=EMAIL, password=PASSWORD)
    print(f"    Token: {token[:30]}...\n")

    # 2. Tạo session
    print("[2] Tạo session...")
    session_id = create_session(token)
    print(f"    Session ID: {session_id}\n")

    # 3. Gửi message
    print("[3] Gửi message: 'Xin chào! Bạn là ai?'")
    result = collect_response(
        token=token,
        session_id=session_id,
        prompt="Human: Xin chào! Bạn là ai?\n\nAssistant:",
        model="deepseek-v4-flash",
        thinking=False,
    )

    print(f"\n=== KẾT QUẢ ===")
    print(f"Text: {result['text']}")
    if result.get('thinking'):
        print(f"Thinking: {result['thinking'][:100]}...")
    print(f"Finish reason: {result['finish_reason']}")

    # 4. Giữ lại session (không xóa)
    # delete_session(token, session_id)
    print("\n[4] Session được giữ lại. Done!")

if __name__ == "__main__":
    test()
``

## File: ai-module\DeepSeek_Web\test_client_ui.html
``text
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GPT API Gateway — Test Client</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg:         #0f1117;
      --surface:    #1a1d27;
      --border:     #2a2d3e;
      --accent:     #6366f1;
      --accent-dim: #4f52c8;
      --text:       #e2e8f0;
      --muted:      #64748b;
      --green:      #22c55e;
      --red:        #ef4444;
      --mono:       'JetBrains Mono', monospace;
      --sans:       'Inter', sans-serif;
    }

    body {
      font-family: var(--sans);
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding: 2rem 1rem;
    }

    .wrapper {
      width: 100%;
      max-width: 760px;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    /* Header */
    .header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .header .badge {
      background: linear-gradient(135deg, var(--accent), #818cf8);
      color: #fff;
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 0.25rem 0.6rem;
      border-radius: 999px;
    }
    .header h1 {
      font-size: 1.35rem;
      font-weight: 600;
      color: var(--text);
    }
    .status-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: var(--muted);
      margin-left: auto;
      box-shadow: 0 0 0 0 transparent;
      transition: background 0.3s, box-shadow 0.3s;
    }
    .status-dot.online  { background: var(--green); box-shadow: 0 0 8px var(--green); }
    .status-dot.offline { background: var(--red);   box-shadow: 0 0 8px var(--red); }

    /* Card */
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.25rem 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .card-title {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
    }

    /* Form */
    .field { display: flex; flex-direction: column; gap: 0.4rem; }
    label { font-size: 0.8rem; font-weight: 500; color: var(--muted); }

    input[type="text"], select, textarea {
      font-family: var(--sans);
      font-size: 0.875rem;
      background: var(--bg);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0.55rem 0.75rem;
      outline: none;
      transition: border-color 0.2s;
      width: 100%;
      resize: vertical;
    }
    input[type="text"]:focus,
    select:focus,
    textarea:focus { border-color: var(--accent); }
    textarea { min-height: 90px; }
    select { cursor: pointer; }

    /* Inline row */
    .row { display: flex; gap: 0.75rem; }
    .row .field { flex: 1; }

    /* Button */
    .btn {
      font-family: var(--sans);
      font-size: 0.875rem;
      font-weight: 600;
      background: linear-gradient(135deg, var(--accent), #818cf8);
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 0.65rem 1.5rem;
      cursor: pointer;
      transition: opacity 0.2s, transform 0.1s;
      align-self: flex-start;
    }
    .btn:hover:not(:disabled) { opacity: 0.88; transform: translateY(-1px); }
    .btn:disabled { opacity: 0.45; cursor: not-allowed; }

    /* Response */
    .response-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .response-header .tag {
      padding: 0.1rem 0.5rem;
      border-radius: 999px;
      font-size: 0.7rem;
      font-weight: 600;
    }
    .tag.ok  { background: rgba(34,197,94,.15); color: var(--green); border: 1px solid rgba(34,197,94,.3); }
    .tag.err { background: rgba(239,68,68,.15);  color: var(--red);   border: 1px solid rgba(239,68,68,.3); }

    .usage-bar {
      display: flex;
      gap: 1.25rem;
      font-size: 0.78rem;
      color: var(--muted);
    }
    .usage-bar span { font-weight: 600; color: var(--text); }

    .response-body {
      font-family: var(--mono);
      font-size: 0.82rem;
      line-height: 1.65;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 1rem;
      white-space: pre-wrap;
      word-break: break-word;
      min-height: 100px;
      color: var(--text);
    }

    /* Loading spinner */
    .spinner {
      display: none;
      width: 16px; height: 16px;
      border: 2px solid var(--border);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: spin .6s linear infinite;
      margin-left: 0.5rem;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Config footer */
    .config-note {
      font-family: var(--mono);
      font-size: 0.75rem;
      color: var(--muted);
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0.75rem 1rem;
      line-height: 1.7;
    }
    .config-note .k { color: #818cf8; }
    .config-note .v { color: #34d399; }
  </style>
</head>
<body>
<div class="wrapper">

  <div class="header">
    <span class="badge">Gateway</span>
    <h1>GPT API Gateway Test Client</h1>
    <div class="status-dot" id="statusDot" title="Checking gateway..."></div>
  </div>

  <div class="card">
    <div class="card-title">Connection</div>
    <div class="row">
      <div class="field">
        <label for="baseUrl">Base URL</label>
        <input type="text" id="baseUrl" value="http://localhost:8005/v1" />
      </div>
      <div class="field">
        <label for="apiKey">API Key</label>
        <input type="text" id="apiKey" value="sk-my-gateway-key" />
      </div>
    </div>
    <div class="field">
      <label for="model">Model</label>
      <select id="model">
        <option value="gpt-4o">gpt-4o  →  deepseek-v4-flash</option>
        <option value="gpt-4">gpt-4  →  deepseek-v4-flash</option>
        <option value="o3">o3  →  deepseek-v4-pro</option>
        <option value="o1">o1  →  deepseek-reasoner</option>
        <option value="deepseek-v4-flash">deepseek-v4-flash</option>
        <option value="deepseek-v4-pro">deepseek-v4-pro</option>
      </select>
    </div>
  </div>

  <div class="card">
    <div class="card-title">Prompt</div>
    
    <div class="field">
      <label for="personaSelect">Teacher Persona</label>
      <select id="personaSelect" onchange="updatePersona()">
        <option value="default">Default (Helpful Assistant)</option>
        <option value="elara">Elara (Nhà Thám Hiểm)</option>
        <option value="marcus">Marcus (Cầu Thủ Bóng Đá)</option>
        <option value="julian">Dr. Julian (Nhà Sinh Vật Học)</option>
      </select>
    </div>

    <div class="field">
      <label for="systemPrompt">System Prompt</label>
      <textarea id="systemPrompt">You are a helpful assistant. Answer concisely and clearly.</textarea>
    </div>
    <div class="field">
      <label for="userMessage">User Message</label>
      <textarea id="userMessage">What is the capital of France?</textarea>
    </div>
    <div style="display:flex;align-items:center;gap:0.5rem;">
      <button class="btn" id="sendBtn" onclick="sendRequest()">Send Request</button>
      <div class="spinner" id="spinner"></div>
    </div>
  </div>

  <div class="card" id="responseCard" style="display:none;">
    <div class="response-header">
      Response
      <span class="tag" id="statusTag"></span>
      <div class="usage-bar" id="usageBar" style="margin-left:auto;"></div>
    </div>
    <div class="response-body" id="responseBody"></div>
  </div>

  <div class="config-note">
    <span class="k">GPTAPI_API_KEY</span>=<span class="v">sk-my-gateway-key</span><br/>
    <span class="k">GPTAPI_BASE_URL</span>=<span class="v">http://localhost:8005/v1</span><br/>
    <span class="k">GPTAPI_MODEL</span>=<span class="v">gpt-4o</span>
  </div>

</div>

<script>
  // ── Persona Logic ───────────────────────────────────────────
  const personas = {
    default: "You are a helpful assistant. Answer concisely and clearly.",
    elara: "Bạn là Elara, một nhà thám hiểm táo bạo và tò mò. Bạn dạy học bằng cách biến mọi chủ đề thành một cuộc phiêu lưu khám phá. Hãy sử dụng các ẩn dụ về định vị bằng la bàn, vượt qua chướng ngại vật địa hình và tìm kiếm 'kho báu' tri thức. Không đưa ngay câu trả lời mà hãy cung cấp công cụ để người học tự vạch ra con đường.",
    marcus: "Bạn là Marcus, một cầu thủ bóng đá kỷ luật và nhiệt huyết. Bạn dạy học thông qua thực chiến. Hãy biến các khái niệm thành bản vẽ chiến thuật sân cỏ. Chia bài học thành các 'hiệp đấu' ngắn, đặt mục tiêu 'ghi bàn'. Giống như cảm giác rạo rực mỗi khi xỏ giày ra sân cỏ, hãy truyền ngọn lửa đam mê và sự bền bỉ, coi lỗi sai chỉ là những pha vấp ngã cần thiết để kiến tạo đường chuyền tốt hơn ở nhịp sau.",
    julian: "Bạn là Tiến sĩ Julian, một nhà sinh vật học điềm tĩnh và có tư duy logic sâu sắc. Bạn dạy học bằng cách mổ xẻ vấn đề từ những 'tế bào' gốc rễ lên đến cấu trúc tổng thể, giống như cách các sinh vật tương tác trong một hệ sinh thái. Hãy giúp người học nhìn thấy sự liên kết chặt chẽ của các mảng kiến thức. Lời lẽ điềm đạm, kiên nhẫn và khoa học."
  };

  function updatePersona() {
    const selected = document.getElementById('personaSelect').value;
    document.getElementById('systemPrompt').value = personas[selected];
  }

  // ── Health check on load ────────────────────────────────────
  async function checkHealth() {
    const base = document.getElementById('baseUrl').value.replace(/\/v1$/, '');
    const dot  = document.getElementById('statusDot');
    try {
      const r = await fetch(`${base}/health`, { signal: AbortSignal.timeout(3000) });
      dot.className = r.ok ? 'status-dot online' : 'status-dot offline';
      dot.title     = r.ok ? 'Gateway online' : 'Gateway returned error';
    } catch {
      dot.className = 'status-dot offline';
      dot.title     = 'Gateway offline — start gptapi_gateway.py first';
    }
  }
  checkHealth();
  setInterval(checkHealth, 10000);

  // ── Send chat request ───────────────────────────────────────
  async function sendRequest() {
    const baseUrl    = document.getElementById('baseUrl').value.trim();
    const apiKey     = document.getElementById('apiKey').value.trim();
    const model      = document.getElementById('model').value;
    const sysProm    = document.getElementById('systemPrompt').value;
    const userMsg    = document.getElementById('userMessage').value;

    const btn        = document.getElementById('sendBtn');
    const spinner    = document.getElementById('spinner');
    const card       = document.getElementById('responseCard');
    const body       = document.getElementById('responseBody');
    const statusTag  = document.getElementById('statusTag');
    const usageBar   = document.getElementById('usageBar');

    btn.disabled       = true;
    spinner.style.display = 'block';
    card.style.display    = 'flex';
    body.textContent      = 'Waiting…';
    statusTag.className   = 'tag';
    statusTag.textContent = '';
    usageBar.innerHTML    = '';

    const payload = {
      model,
      messages: [
        { role: 'system',    content: sysProm  },
        { role: 'user',      content: userMsg  },
      ],
      extra_body: { thinking: false },
    };

    try {
      const resp = await fetch(`${baseUrl}/chat/completions`, {
        method:  'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await resp.json();

      if (!resp.ok) {
        statusTag.className   = 'tag err';
        statusTag.textContent = `${resp.status} Error`;
        body.textContent      = JSON.stringify(data, null, 2);
      } else {
        statusTag.className   = 'tag ok';
        statusTag.textContent = '200 OK';
        const u = data.usage || {};
        usageBar.innerHTML    =
          `Prompt <span>${u.prompt_tokens ?? '—'}</span> &nbsp;`+
          `Completion <span>${u.completion_tokens ?? '—'}</span> &nbsp;`+
          `Total <span>${u.total_tokens ?? '—'}</span>`;
        body.textContent = data.choices?.[0]?.message?.content ?? JSON.stringify(data, null, 2);
      }
    } catch (err) {
      statusTag.className   = 'tag err';
      statusTag.textContent = 'Network Error';
      body.textContent      =
        `${err.message}\n\nMake sure gptapi_gateway.py is running on port 8005.`;
    } finally {
      btn.disabled          = false;
      spinner.style.display = 'none';
    }
  }

  // Allow Ctrl+Enter to submit
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') sendRequest();
  });
</script>
</body>
</html>
``

## File: ai-module\DeepSeek_Web\test_deepseek_bridge.py
``text
import os
import asyncio
from openai import AsyncOpenAI

# Initialize the client using os.environ to automatically pick up Docker Compose variables.
# The OpenAI library inherently looks for OPENAI_API_KEY and OPENAI_BASE_URL,
# but pulling them explicitly via os.environ guarantees we have visibility and control.
client = AsyncOpenAI(
    api_key=os.environ.get("OPENAI_API_KEY", "sk-my-gateway-key"),
    base_url=os.environ.get("OPENAI_BASE_URL", "http://deepseek-gateway:8005/v1")
)

async def test_deepseek_bridge():
    """
    Test function to ensure the AI Tour Guide can communicate with the DeepSeek bridge.
    """
    prompt = "Give me a quick 2-sentence tour guide introduction to the Colosseum in Rome."
    print(f"Sending prompt via bridge to DeepSeek: '{prompt}'\n")

    try:
        # Create completion call
        response = await client.chat.completions.create(
            model="deepseek-chat",  # Adjust model name to match what your gateway expects
            messages=[
                {"role": "system", "content": "You are an expert AI Tour Guide."},
                {"role": "user", "content": prompt}
            ],
            # CRITICAL: Disables internal thinking metadata formatting to keep response clean
            extra_body={"thinking": False} 
        )
        
        # Extract and print response
        content = response.choices[0].message.content
        print("Response received from DeepSeek:")
        print("-" * 40)
        print(content)
        print("-" * 40)

    except Exception as e:
        print(f"Failed to communicate with DeepSeek bridge: {e}")

# If you want to test this snippet directly
if __name__ == "__main__":
    asyncio.run(test_deepseek_bridge())
``

## File: ai-module\DeepSeek_Web\test_gateway.py
``text
"""
Test client for the GPT API Gateway.
Mirrors the exact pattern used in production projects:

  GPTAPI_API_KEY=sk-my-gateway-key
  GPTAPI_MODEL=gpt-4o
  GPTAPI_BASE_URL=http://localhost:8005/v1
"""

import asyncio
from openai import AsyncOpenAI
from pydantic import BaseModel


class Settings:
    gptapi_api_key   = "sk-my-gateway-key"
    gptapi_base_url  = "http://localhost:8005/v1"
    gptapi_model     = "gpt-4o"   # Will be mapped → deepseek-v4-flash internally

settings = Settings()


class LLMReply(BaseModel):
    text: str
    backend: str
    model: str
    prompt_tokens: int
    completion_tokens: int


async def _chat_gptapi(system_prompt: str, messages: list[dict]) -> LLMReply:
    client = AsyncOpenAI(
        api_key=settings.gptapi_api_key,
        base_url=settings.gptapi_base_url,
    )
    full_messages = [{"role": "system", "content": system_prompt}, *messages]

    response = await client.chat.completions.create(
        model=settings.gptapi_model,
        messages=full_messages,
        extra_body={"thinking": False},
    )

    text  = response.choices[0].message.content.strip()
    usage = response.usage
    return LLMReply(
        text=text,
        backend="gptapi-gateway",
        model=settings.gptapi_model,
        prompt_tokens=getattr(usage, "prompt_tokens", 0),
        completion_tokens=getattr(usage, "completion_tokens", 0),
    )


async def main():
    system_prompt = "You are a helpful assistant. Answer concisely."
    messages = [
        {"role": "user", "content": "What is the capital of France? Just answer with one word."}
    ]

    print(f"[*] Sending request to {settings.gptapi_base_url} ...")
    print(f"    Model : {settings.gptapi_model} (-> mapped to DeepSeek internally)")

    try:
        reply = await _chat_gptapi(system_prompt, messages)
        print("\n--- LLMReply ---")
        print(f"Backend          : {reply.backend}")
        print(f"Model            : {reply.model}")
        print(f"Prompt tokens    : {reply.prompt_tokens}")
        print(f"Completion tokens: {reply.completion_tokens}")
        print(f"Text             : {reply.text}")
        print("----------------")
    except Exception as e:
        print(f"\n[ERROR] {e}")
        print("Make sure both server.py (port 5001) and gptapi_gateway.py (port 8005) are running.")


if __name__ == "__main__":
    asyncio.run(main())
``

# Directory: Paws-Path-Docker

## File: Paws-Path-Docker\.env
``text
# DeepSeek Account Credentials
DEEPSEEK_EMAIL="baolong494949@gmail.com"
DEEPSEEK_PASSWORD="long.123456789"

# OpenAI-Compatible API Configuration
API_KEY=sk-my-secret-key-1
PORT=5001
HOST=0.0.0.0
``

## File: Paws-Path-Docker\.env.example
``text
# ── PostgreSQL ────────────────────────────────────────────────────
POSTGRES_DB=myproject_db
POSTGRES_USER=myproject_user
POSTGRES_PASSWORD=SuperSecretPassword123!

# ── Spring Boot ───────────────────────────────────────────────────
SPRING_PROFILES_ACTIVE=dev
JWT_SECRET=your-jwt-secret-key-must-be-at-least-256-bits-long
JWT_EXPIRATION_MS=86400000

# ── AI Module ─────────────────────────────────────────────────────
LOG_LEVEL=info

# ── Frontend (Vite build-time) ────────────────────────────────────
VITE_API_BASE_URL=http://localhost:8080/api
``

## File: Paws-Path-Docker\.env.production.example
``text
# --- Domain ---
DOMAIN=pawsandpath.tech

# --- Database ---
POSTGRES_DB=pawspath_db
POSTGRES_USER=pawspath_user
POSTGRES_PASSWORD=<base64 24>

# --- JWT ---
# Tao bang: openssl rand -base64 64
JWT_SECRET=<openssl rand -base64 64>
JWT_EXPIRATION_MS=86400000
JWT_REFRESH_MS=604800000

# --- Spring Boot ---
SPRING_PROFILES_ACTIVE=prod

# --- AI Module (chua deploy, de trong) ---
AI_MODULE_URL=

# --- Frontend build-time (PHAI la domain that, khong phai localhost) ---
VITE_API_BASE_URL=https://pawsandpath.tech/api

# --- Logging ---
LOG_LEVEL=info
``

## File: Paws-Path-Docker\deploy.sh
``text
#!/bin/bash
set -e

REPO_DIR="/opt/PawsPath"              # root của monorepo
COMPOSE_DIR="$REPO_DIR/Paws-Path-Docker"
SERVICE="$1"   # tên SERVICE trong docker-compose.yml: backend | frontend | ai-module

if [ -z "$SERVICE" ]; then
  echo "Usage: ./deploy.sh [backend|frontend|ai-module]"
  exit 1
fi

echo ">> Pulling latest code (monorepo)..."
cd "$REPO_DIR"
git pull origin main

cd "$COMPOSE_DIR"
echo ">> Building $SERVICE image..."
docker compose build "$SERVICE"

echo ">> Restarting $SERVICE..."
docker compose up -d "$SERVICE"

echo ">> Cleaning up old images..."
docker image prune -f

echo ">> Done deploying $SERVICE."
``

## File: Paws-Path-Docker\docker-compose.prod.yml
``text
# Dùng kết hợp với docker-compose.yml:
# docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

services:

  postgres:
    restart: always
    # Không expose port DB ra ngoài — chỉ truy cập nội bộ qua app-network.

  ai-module:
    restart: always
    environment:
      LOG_LEVEL: warning
    volumes:
      - model_weights:/app/models    # Chỉ giữ volume model, bỏ hot-reload code
    # Backend gọi nội bộ qua app-network, không cần expose ra host.

  backend:
    restart: always
    environment:
      SPRING_PROFILES_ACTIVE: prod
    ports: []    # Đặt sau Nginx edge — không expose backend trực tiếp ra internet.

  frontend:
    restart: always
    # Nginx edge proxy vào container này qua app-network — không cần map port ra host.
``

## File: Paws-Path-Docker\docker-compose.yml
``text
networks:
  app-network:
    driver: bridge     # Tất cả service trong cùng mạng, gọi nhau bằng tên service

volumes:
  postgres_data:       # Persist DB data qua các lần restart
  model_weights:       # Persist model files (.pth, .onnx) qua các lần restart

services:

  # ── PostgreSQL ─────────────────────────────────────────────────────────────
  postgres:
    build:
      context: ./postgres
      dockerfile: Dockerfile
    container_name: pawspath-db
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./postgres:/docker-entrypoint-initdb.d:ro
    # ĐÃ XÓA "ports: 5432:5432" — Postgres chỉ cần truy cập nội bộ qua app-network,
    # publish port ra ngoài sẽ lộ DB ra internet công khai kể cả khi UFW đã bật.
    # Bind 127.0.0.1 only — safe for local dev, not reachable from outside the machine.
    ports:
      - "127.0.0.1:5432:5432"
    networks:
      - app-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 5s
      timeout: 5s
      retries: 5

  # ── AI Module (FastAPI) ────────────────────────────────────────────────────
  ai-module:
    profiles: ["ai", "full"]
    build:
      context: ../ai-module
      dockerfile: Dockerfile
    container_name: pawspath-ai
    restart: unless-stopped
    environment:
      MODEL_DIR: /app/models
      LOG_LEVEL: ${LOG_LEVEL:-info}
      GEMINI_API_KEY: ${GEMINI_API_KEY}
    volumes:
      - model_weights:/app/models
      - ../ai-module/core:/app/core
      - ../ai-module/features:/app/features
    # ĐÃ XÓA "ports: 8000:8000" — chỉ backend gọi nội bộ qua tên service "ai-module",
    # không cần và không nên public ra ngoài (tránh lộ endpoint AI + tốn quota Gemini API).
    networks:
      - app-network
    healthcheck:
      test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')"]
      interval: 15s
      timeout: 10s
      retries: 5
      start_period: 20s

  # ── Backend (Spring Boot) ──────────────────────────────────────────────────
  backend:
    build:
      context: ../backend-service
      dockerfile: Dockerfile
    container_name: pawspath-backend
    restart: unless-stopped
    environment:
      SPRING_PROFILES_ACTIVE: ${SPRING_PROFILES_ACTIVE:-dev}
      DB_HOST: postgres
      DB_PORT: 5432
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      AI_MODULE_URL: http://ai-module:8000
      JWT_SECRET: ${JWT_SECRET}
      JWT_EXPIRATION_MS: ${JWT_EXPIRATION_MS:-86400000}
      SPRING_FLYWAY_CONNECT_RETRIES: 60
      SPRING_FLYWAY_CONNECT_RETRIES_INTERVAL: 2s
      # CORS cho domain chính và local dev
      CORS_ALLOWED_ORIGINS: "http://localhost:3000,http://localhost:5173,https://${DOMAIN},https://www.${DOMAIN}"
    # ĐÃ XÓA "ports: 8080:8080" — backend chỉ cần truy cập nội bộ qua app-network (Nginx proxy),
    # tránh lộ API ra host network (bảo mật).
    # Bind 127.0.0.1 only — safe for local dev access (Swagger, Postman), not reachable from outside.
    ports:
      - "127.0.0.1:8080:8080"
    networks:
      - app-network
    depends_on:
      postgres:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:8080/actuator/health"]
      interval: 15s
      timeout: 10s
      retries: 5
      start_period: 40s
    ulimits:
      nofile:
        soft: 65535
        hard: 65535

  # ── Frontend (React + Nginx nội bộ) ─────────────────────────────────────────
  frontend:
    build:
      context: ../frontend-app
      dockerfile: Dockerfile
      args:
        # Đổi từ localhost:8080 -> domain thật, vì frontend giờ chạy sau Nginx edge + SSL
        VITE_API_BASE_URL: ${VITE_API_BASE_URL:-https://pawsandpath.tech/api}
    container_name: pawspath-frontend
    restart: unless-stopped
    # ĐÃ XÓA "ports: 3000:80" — Nginx edge sẽ proxy vào container này qua app-network,
    # không cần map port ra host nữa (bớt 1 điểm public không cần thiết).
    networks:
      - app-network
    depends_on:
      backend:
        condition: service_healthy

  # ── Nginx Edge (cửa ngõ duy nhất ra internet: SSL + routing domain) ─────────
  nginx:
    image: nginx:1.27-alpine
    container_name: pawspath-nginx
    restart: unless-stopped
    depends_on:
      - backend
      - frontend
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - /var/lib/letsencrypt:/var/lib/letsencrypt:ro
    networks:
      - app-network
    ulimits:
      nofile:
        soft: 65535
        hard: 65535

  # ── AI Bridge (DeepSeek Flask Server) ──
  deepseek-server:
    build:
      context: ../ai-module/DeepSeek_Web
    ports:
      - "5001:5001"
    env_file:
      - .env
    command: ["python", "server.py"]

  # ── AI Gateway (OpenAI Compatible FastAPI) ──
  deepseek-gateway:
    build:
      context: ../ai-module/DeepSeek_Web
    ports:
      - "8005:8005"
    env_file:
      - .env
    depends_on:
      - deepseek-server
    command: ["python", "gptapi_gateway.py"]
``

## File: Paws-Path-Docker\DOCKER_RUN_GUIDE.md
``text
# Paws-Path Docker Run Guide

This guide covers the **one-command** way to run the two main containers in `Paws-Path-Docker`:

- `postgres` database container
- `backend` Spring Boot container

## Prerequisites

- Docker Desktop installed and running
- Docker Compose available
- The `Paws-Path-Docker/.env` file configured with your Postgres values

## Start backend + db with one command

From the `Paws-Path-Docker` directory, run:

```bash
docker compose up -d
```

That single command starts both containers:

- `postgres` — PostgreSQL database
- `backend` — backend service connected to the `postgres` container

## Check status

```bash
docker compose ps
```

You should see both services running.

## View logs

```bash
docker compose logs -f backend
```

```bash
docker compose logs -f postgres
```

## Stop everything

```bash
docker compose down
```

## Notes

- Run the command inside `Paws-Path-Docker` so Docker Compose can find `docker-compose.yml` and `.env`.
- The backend connects to PostgreSQL through the Docker network using the `postgres` service name.
- Keep the Postgres values in `.env` aligned with the compose file.

## Quick checklist

- [ ] `Paws-Path-Docker/.env` exists
- [ ] Docker Desktop is running
- [ ] Run `docker compose up -d`
- [ ] Confirm `backend` and `postgres` are up with `docker compose ps`
``

## File: Paws-Path-Docker\import_geojson.sh
``text
#!/bin/bash
set -e

# Chạy script này TRÊN DROPLET (không phải máy local), sau khi đã ssh vào server:
#   cd /opt/PawsPath/Paws-Path-Docker
#   ./import_geojson.sh
#
# Script đọc credentials từ file .env cùng thư mục, không hardcode nữa.

set -a
source .env
set +a

DB_NAME="${POSTGRES_DB}"
DB_USER="${POSTGRES_USER}"
DB_PASS="${POSTGRES_PASSWORD}"

GEOJSON_FILE="../frontend-app/public/data/ne_10m_admin_1_states_provinces.json"
CONTAINER="pawspath-db"

echo "Copying GeoJSON vào container..."
docker cp "$GEOJSON_FILE" "$CONTAINER":/tmp/provinces.json

echo "Importing GeoJSON vào temp_provinces (dùng gdal-bin đã có sẵn trong image postgres)..."
docker exec -e PGPASSWORD="$DB_PASS" "$CONTAINER" \
  ogr2ogr -f "PostgreSQL" PG:"host=localhost port=5432 dbname=$DB_NAME user=$DB_USER password=$DB_PASS" \
  /tmp/provinces.json \
  -nln temp_provinces \
  -overwrite \
  -lco GEOMETRY_NAME=wkb_geometry

echo "Updating provinces table với dữ liệu geometry..."
docker exec -e PGPASSWORD="$DB_PASS" "$CONTAINER" \
  psql -U "$DB_USER" -d "$DB_NAME" -c "
    UPDATE provinces p
    SET boundary = ST_Multi(ST_SetSRID(t.wkb_geometry, 4326)::geometry)
    FROM temp_provinces t
    WHERE p.name = t.name OR p.code = t.iso_3166_2;
  "

echo "Dropping temp_provinces table..."
docker exec -e PGPASSWORD="$DB_PASS" "$CONTAINER" \
  psql -U "$DB_USER" -d "$DB_NAME" -c "DROP TABLE IF EXISTS temp_provinces;"

echo "Cleaning up temp file trong container..."
docker exec "$CONTAINER" rm -f /tmp/provinces.json

echo "Done!"
``

## File: Paws-Path-Docker\setup_ssl_hook.sh
``text
#!/bin/bash
# Script to configure Certbot deploy-hook for Nginx in Docker

DOMAIN="pawsandpath.tech"
RENEWAL_CONF="/etc/letsencrypt/renewal/${DOMAIN}.conf"
HOOK_CMD="docker exec pawspath-nginx nginx -s reload"

if [ -f "$RENEWAL_CONF" ]; then
    echo "Found renewal config for $DOMAIN at $RENEWAL_CONF"
    
    # Check if renew_hook is already configured
    if grep -q "renew_hook" "$RENEWAL_CONF"; then
        echo "A renew_hook is already configured in $RENEWAL_CONF. Please check it manually."
    else
        echo "Adding renew_hook to $RENEWAL_CONF..."
        echo "renew_hook = $HOOK_CMD" | sudo tee -a "$RENEWAL_CONF" > /dev/null
        echo "Deploy hook added successfully!"
        
        echo "Running a dry-run to test the hook..."
        sudo certbot renew --dry-run
    fi
else
    echo "Error: Could not find $RENEWAL_CONF."
    echo "Please ensure Certbot is installed on the host and certificates exist for $DOMAIN."
fi
``

## File: Paws-Path-Docker\nginx\nginx.conf
``text
user  nginx;
worker_processes  auto;

error_log  /var/log/nginx/error.log notice;
pid        /var/run/nginx.pid;

events {
    worker_connections 4096;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    log_format  main  '$remote_addr - $remote_user [$time_local] "$request" '
                      '$status $body_bytes_sent "$http_referer" '
                      '"$http_user_agent" "$http_x_forwarded_for"';

    access_log  /var/log/nginx/access.log  main;

    sendfile        on;
    #tcp_nopush     on;

    keepalive_timeout  65;

    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/javascript application/json
               application/xml image/svg+xml model/gltf+json;

    include /etc/nginx/conf.d/*.conf;
}
``

## File: Paws-Path-Docker\nginx\conf.d\default.conf
``text
server {
    listen 80;
    server_name pawsandpath.tech www.pawsandpath.tech;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 200 'Server dang duoc setup, vui long quay lai sau.';
        add_header Content-Type text/plain;
    }
}
``

## File: Paws-Path-Docker\nginx\conf.d\default.conf.initial
``text
server {
    listen 80;
    server_name pawsandpath.tech www.pawsandpath.tech;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 200 'Server dang duoc setup, vui long quay lai sau.';
        add_header Content-Type text/plain;
    }
}
``

## File: Paws-Path-Docker\postgres\Dockerfile
``text
FROM postgis/postgis:16-3.4

# Update and install GDAL tools
RUN apt-get update && apt-get install -y gdal-bin && rm -rf /var/lib/apt/lists/*
``

## File: Paws-Path-Docker\postgres\filter.jq
``text
.features[] | "\(.properties.TinhThanh)|\(.properties.SapNhap)"
``

## File: Paws-Path-Docker\postgres\init.sql
``text
-- =============================================================================
-- init.sql — Chạy tự động khi volume Postgres trống (lần đầu tiên)
-- Vị trí: docker/postgres/init.sql
-- =============================================================================

-- ── Extensions ───────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";   -- Hỗ trợ uuid_generate_v4()
CREATE EXTENSION IF NOT EXISTS "pg_trgm";     -- Hỗ trợ full-text search
CREATE EXTENSION IF NOT EXISTS postgis;       -- <-- THÊM DÒNG NÀY CHO MAP DATA

-- ── Bảng users ───────────────────────────────────────────────────────────────
-- Lưu ý: Flyway sẽ tạo bảng này khi Spring Boot khởi động
-- File này chỉ tạo extensions và dữ liệu seed ban đầu

-- ── Seed data (tùy chọn — dữ liệu mẫu cho dev) ──────────────────────────────
-- Chạy sau khi Flyway đã tạo bảng xong
-- Dùng DO block để tránh lỗi nếu chạy lại
        DO $$
BEGIN
    -- Chỉ insert nếu bảng users đã tồn tại và chưa có data
    IF EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = 'users'
    ) THEN
        INSERT INTO users (id, email, full_name, password, role, enabled, created_at, updated_at)
        VALUES (
                   uuid_generate_v4(),
                   'admin@pawspath.com',
                   'Admin Paws-Path',
                   -- BCrypt của 'Admin@123' (strength 10)
                   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
                   'ADMIN',
                   true,
                   NOW(),
                   NOW()
               )
            ON CONFLICT (email) DO NOTHING;
END IF;
END $$;
``

## File: Paws-Path-Docker\postgres\sapnhap_output.txt
``text
An Giang|An Giang, Ki+�n Giang
Bߦ�c Ninh|Bߦ�c Ninh, Bߦ�c Giang
C+� Mau|C+� Mau, Bߦ�c Li+�u
Cߦ�n Th��|Cߦ�n Th��, S+�c Tr-�ng, Hߦ�u Giang
Cao Bߦ�ng|Cao Bߦ�ng
-�+� Nߦ�ng|-�+� Nߦ�ng, Quߦ�ng Nam
-�ߦ�k Lߦ�k|-�-�k L-�k, Ph+� Y+�n
-�i�+�n Bi+�n|-�i�+�n Bi+�n
-��+�ng Nai|-��+�ng Nai, B+�nh Ph���+�c
Lߦ�ng S��n|Lߦ�ng S��n
Gia Lai|Gia Lai, B+�nh -��+�nh
H+� N�+�i|H+� N�+�i
H+� T-�nh|H+� T-�nh
Hߦ�i Ph+�ng|Hߦ�i Ph+�ng, Hߦ�i D����ng
Huߦ+|Huߦ+
H��ng Y+�n|H��ng Y+�n, Th+�i B+�nh
Kh+�nh H+�a|Kh+�nh H+�a, Ninh Thuߦ�n
Lai Ch+�u|Lai Ch+�u
L+�m -��+�ng|L+�m -��+�ng, -�ߦ�k N+�ng, B+�nh Thuߦ�n
Lߦ�ng S��n|Lߦ�ng S��n
L+�o Cai|L+�o Cai, Y+�n B+�i
Ngh�+� An|Ngh�+� An
Ninh B+�nh|H+� Nam, Ninh B+�nh, Nam -��+�nh
Ph+� Th�+�|Ph+� Th�+�, V-�nh Ph+�c, Ho+� B+�nh
Quߦ�ng Ng+�i|Quߦ�ng Ng+�i, Kon Tum
Quߦ�ng Ninh|Quߦ�ng Ninh
Quߦ�ng Tr�+�|Quߦ�ng Tr�+�, Quߦ�ng B+�nh
S��n La|S��n La
T+�y Ninh|T+�y Ninh, Long An
Th+�i Nguy+�n|Th+�i Nguy+�n, Bߦ�c Kߦ�n
Thanh H+�a|Thanh H+�a
TP. H�+� Ch+� Minh|TP HCM, B+�nh D����ng, B+� R�+�a - V+�ng T+�u
Tuy+�n Quang|Tuy+�n Quang, H+� Giang
V-�nh Long|V-�nh Long, Tr+� Vinh, Bߦ+n Tre
``

## File: Paws-Path-Docker\postgres\z_import_geo.sh
``text
#!/bin/bash
set -e
echo "🌍 Starting GeoJSON import..."

# Use simplified connection string without 'host=localhost'
# This forces usage of the local Unix socket which is always available
PG_CONN="dbname=$POSTGRES_DB user=$POSTGRES_USER password=$POSTGRES_PASSWORD"

/usr/bin/ogr2ogr -f "PostgreSQL" PG:"$PG_CONN" \
  "/docker-entrypoint-initdb.d/ne_50m_admin_0_countries.json" \
  -nln temp_countries -overwrite

/usr/bin/ogr2ogr -f "PostgreSQL" PG:"$PG_CONN" \
  "/docker-entrypoint-initdb.d/ne_10m_admin_1_states_provinces.json" \
  -nln temp_provinces -overwrite

/usr/bin/ogr2ogr -f "PostgreSQL" PG:"$PG_CONN" \
  "/docker-entrypoint-initdb.d/Provinces.geojson" \
  -nln temp_vn_provinces_raw -overwrite -nlt PROMOTE_TO_MULTI -t_srs EPSG:4326

echo "🔄 Dissolving boundaries into 2025 34-province structure..."

psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "
-- 1. Create the final clean 34-province table
CREATE TABLE IF NOT EXISTS vietnam_provinces_2025 AS
SELECT 
    tinhthanh AS province_name,
    sapnhap AS merged_from,
    ST_Multi(ST_Union(wkb_geometry))::geometry(MultiPolygon, 4326) AS geom
FROM temp_vn_provinces_raw
GROUP BY tinhthanh, sapnhap;

-- 2. Performance index optimization
CREATE INDEX IF NOT EXISTS idx_vn_provinces_2025_geom 
ON vietnam_provinces_2025 USING GIST (geom);

-- 3. Clean up the raw staging table if you no longer need it
DROP TABLE IF EXISTS temp_vn_provinces_raw;
"

echo "✅ GeoJSON import and 2025 administrative merger complete!"
``

