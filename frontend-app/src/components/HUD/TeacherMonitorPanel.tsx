import { AlertTriangle, Loader2, Move, Wifi, WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import GamePanel, { GameWell } from './skin/GamePanel';
import GameButton from './skin/GameButton';
import { useDraggablePanel } from '../../hooks/useDraggablePanel';
import { decodeSelection } from '../../hooks/useStompMonitoring';
import type { EarthSyncMessage, MonitoringEvent, MonitoringStatus } from '../../hooks/useStompMonitoring';

/** The most specific thing the teacher has open (landmark > province > country), for the feed. */
function selectionLabel(message: EarthSyncMessage): string {
  const s = decodeSelection(message);
  return s?.landmark ?? s?.province ?? s?.country ?? '';
}

type Props = {
  monitorStatus: MonitoringStatus;
  monitorEvents: MonitoringEvent[];
  /** i18n key (namespace `mapui`) of the last stop-session error, if any. */
  monitorError: string | null;
  endingSession: boolean;
  onStop: () => void;
};

/**
 * Teacher monitoring mode (top left): live connection status, stop button and the class's sync feed.
 * It takes the player HUD's slot (same corner and width; the teacher has no HUD) and stays above
 * the landmark card under it (sm: from 306px). On phones the card is a bottom sheet, so the panel
 * keeps to the top third. The feed shrinks and scrolls to fit. The teacher can drag it elsewhere
 * by its title bar (remembered per device; double-click puts it back).
 */
export default function TeacherMonitorPanel({ monitorStatus, monitorEvents, monitorError, endingSession, onStop }: Props) {
  const { t: tMap, i18n } = useTranslation('mapui');
  const handleStopMonitoring = onStop;
  const { ref: panelRef, style: dragStyle, handleProps: dragHandle } = useDraggablePanel<HTMLElement>('pawpaths_monitor_panel_offset');
  return (
    <GamePanel
      as="aside"
      ref={panelRef}
      style={dragStyle}
      aria-label={tMap('monitor.title')}
      headerColor="green"
      title={
        <span {...dragHandle} title={tMap('monitor.moveHint')} className="block cursor-grab touch-none select-none active:cursor-grabbing">
          {tMap('monitor.title')}
        </span>
      }
      headerExtra={
        <button
          type="button"
          {...dragHandle}
          aria-label={tMap('monitor.move')}
          title={tMap('monitor.moveHint')}
          className="-mr-1 flex h-8 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white active:cursor-grabbing"
        >
          <Move className="h-4 w-4" aria-hidden="true" />
        </button>
      }
      className="absolute left-3 top-3 z-30 max-h-[min(276px,30dvh)] w-[min(360px,calc(100vw-24px))] drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)] sm:left-6 sm:top-6 sm:max-h-[276px]"
      bodyClassName="flex flex-col"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-1">
        {/* Connection status + stop */}
        <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
          <p role="status" className="flex min-w-0 flex-1 items-center gap-2 text-sm font-bold">
            {monitorStatus === 'connected' ? (
              <span className="relative flex h-3 w-3 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-600 ring-2 ring-white" />
              </span>
            ) : monitorStatus === 'connecting' ? (
              <Loader2 className="h-4 w-4 shrink-0 text-slate-600 motion-safe:animate-spin" aria-hidden="true" />
            ) : monitorStatus === 'error' ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            ) : (
              <Wifi className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
            )}
            <span
              className={
                monitorStatus === 'connected'
                  ? 'text-emerald-900'
                  : monitorStatus === 'error'
                    ? 'text-red-800'
                    : 'text-[#2b2f45]'
              }
            >
              {tMap(`monitor.status.${monitorStatus}`)}
            </span>
          </p>
          <GameButton
            color="red"
            loading={endingSession}
            icon={<WifiOff className="h-4 w-4" aria-hidden="true" />}
            onClick={handleStopMonitoring}
            className="ml-auto !normal-case !tracking-normal focus-visible:!ring-blue-700"
          >
            {tMap('monitor.stop')}
          </GameButton>
        </div>

        {/* Stop error */}
        {monitorError && (
          <div role="alert" className="shrink-0">
            <GameWell className="flex items-start gap-2 px-2 py-1.5 text-xs font-semibold !text-red-800">
              <AlertTriangle className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tMap(monitorError)}</span>
            </GameWell>
          </div>
        )}

        {/* Live sync feed */}
        <GameWell className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center justify-between gap-2 border-b-2 border-[#d4d7e2] px-2 py-1.5 text-xs font-extrabold uppercase tracking-wide">
            <h3>{tMap('monitor.feed')}</h3>
            <span className="font-game normal-case text-[#3d4257]" aria-label={tMap('monitor.eventCount', { count: monitorEvents.length })}>
              {monitorEvents.length}
            </span>
          </div>
          {monitorEvents.length === 0 ? (
            <p className="px-2 py-2 text-xs italic text-[#3d4257]">{tMap('monitor.empty')}</p>
          ) : (
            <ul className="min-h-0 divide-y divide-[#e3e5ee] overflow-y-auto overscroll-contain">
              {monitorEvents.map(evt => (
                <li key={evt.id} className="px-2 py-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-emerald-800">
                      {evt.message.action || tMap('monitor.event')}
                    </span>
                    <time className="shrink-0 text-[#4a4f63]" dateTime={evt.receivedAt}>
                      {new Date(evt.receivedAt).toLocaleTimeString(i18n.language)}
                    </time>
                  </div>
                  <div className="mt-0.5 truncate text-[#3d4257]">
                    {[
                      selectionLabel(evt.message) ? tMap('monitor.target', { slug: selectionLabel(evt.message) }) : '',
                      evt.message.cameraPosition
                        ? tMap('monitor.camera', {
                          lng: evt.message.cameraPosition.lng?.toFixed?.(1) ?? '?',
                          lat: evt.message.cameraPosition.lat?.toFixed?.(1) ?? '?',
                        })
                        : '',
                    ].filter(Boolean).join(' · ')}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </GameWell>
      </div>
    </GamePanel>
  );
}
