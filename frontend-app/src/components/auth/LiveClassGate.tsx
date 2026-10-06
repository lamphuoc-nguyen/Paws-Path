import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { teacherService } from "../../services/teacherService";
import type { ClassSession } from "../../services/teacherService";
import { classIdFromState, classNav } from "../../utils/classNav";

/** The teacher's class with a running (ACTIVE or PAUSED) session, most recently started first. */
async function findRunningClass(): Promise<string | null> {
    try {
        const classes = await teacherService.getClasses();
        const sessions = await Promise.all(classes.map((c) => teacherService.getActiveSession(c.id)));
        const running = sessions
            .filter((s): s is ClassSession => !!s)
            .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
        return running[0]?.classId ?? null;
    } catch {
        return null;
    }
}

/**
 * The class id reaches /map in router state, not the URL. A teacher who opens /map without it
 * (new tab, bookmark, the tab was closed mid-class) goes back to monitoring their running
 * session, if any; otherwise they get the normal map. Everyone else passes straight through.
 */
export default function LiveClassGate({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const needsLookup = user?.role === "TEACHER" && !classIdFromState(location.state);
    // Set only when no session runs; a found class shows up in location.state instead, so the
    // map never mounts once without it (its view mode is chosen on mount)
    const [nothingRunning, setNothingRunning] = useState(false);

    useEffect(() => {
        if (!needsLookup) return;
        let cancelled = false;
        findRunningClass().then((classId) => {
            if (cancelled) return;
            if (classId) navigate(location.pathname, { replace: true, state: classNav(classId) });
            else setNothingRunning(true);
        });
        return () => {
            cancelled = true;
        };
    }, [needsLookup, navigate, location.pathname]);

    if (needsLookup && !nothingRunning) {
        return (
            <div role="status" className="flex min-h-screen items-center justify-center text-[24px] font-bold text-[#002DAC]">
                Loading...
            </div>
        );
    }
    return <>{children}</>;
}
