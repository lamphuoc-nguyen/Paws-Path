import { useCallback, useMemo, useState } from 'react';

import { useMyAvatar } from './useMyAvatar';
import { avatarUri, useAvatarStylesVersion } from '../utils/avatar';
import type { AuthUser } from '../types/auth';

/** The player's DiceBear avatar (drawn locally; only "style:seed" is saved) and its picker. */
export function usePlayerAvatar(user: AuthUser | null) {
  const myAvatar = useMyAvatar(!!user?.id);
  const [pickerOpen, setPickerOpen] = useState(false);
  const fallbackSeed = user?.fullName || user?.username || 'Guest';
  // The avatar's style artwork loads on demand; the version bumps (and this recomputes) when it arrives.
  const stylesVersion = useAvatarStylesVersion();
  const src = useMemo(
    () => avatarUri(myAvatar.code, fallbackSeed),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [myAvatar.code, fallbackSeed, stylesVersion]
  );
  const openPicker = useCallback(() => setPickerOpen(true), []);
  const closePicker = useCallback(() => setPickerOpen(false), []);

  return { code: myAvatar.code, save: myAvatar.save, src, fallbackSeed, pickerOpen, openPicker, closePicker };
}
