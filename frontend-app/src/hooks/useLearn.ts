import { useCallback, useState } from 'react';

import { playSfx } from '../utils/uiSound';

/** Whether the Learn panel is open, and on which lesson (null = the lesson list). */
export function useLearn() {
  const [open, setOpen] = useState(false);
  const [lessonId, setLessonId] = useState<string | null>(null);
  const openHome = useCallback(() => {
    playSfx('bookOpen');
    setLessonId(null);
    setOpen(true);
  }, []);
  const openLesson = useCallback((id: string) => {
    playSfx('bookOpen');
    setLessonId(id);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  return { open, lessonId, setLessonId, openHome, openLesson, close };
}
