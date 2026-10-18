import { useCallback, useEffect, useState } from 'react';

import { useShop } from './useShop';
import type { ShopItemCode } from '../services/shopApi';
import { playSfx } from '../utils/uiSound';

/** Paw Coins and the shop panel. Coins are paid together with XP, so `xp` going up refreshes the balance. */
export function usePlayerShop(enabled: boolean, xp: number) {
  const shop = useShop(enabled);
  const { refresh: refreshShop, buy: buyShopItem } = shop;
  const [shopOpen, setShopOpen] = useState(false);
  // Shields bought: the lobby's daily panel shows them, so it reloads when this changes.
  const [shieldBuys, setShieldBuys] = useState(0);
  const openShop = useCallback(() => {
    playSfx('bookOpen');
    setShopOpen(true);
    void refreshShop();
  }, [refreshShop]);
  const handleBuy = useCallback(async (code: ShopItemCode) => {
    await buyShopItem(code);
    if (code === 'STREAK_SHIELD') setShieldBuys((n) => n + 1);
  }, [buyShopItem]);
  useEffect(() => {
    if (xp > 0) void refreshShop();
  }, [xp, refreshShop]);

  return { shop, shopOpen, setShopOpen, shieldBuys, openShop, handleBuy };
}
