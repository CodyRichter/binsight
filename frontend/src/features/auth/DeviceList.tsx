import { Button } from "@mantine/core";
import { IconDeviceLaptop, IconDeviceMobile } from "@tabler/icons-react";
import { ListSection } from "@/components/ListSection";
import { Mark } from "@/components/Mark";
import { MarkRow } from "@/components/MarkRow";
import { PageState } from "@/components/PageState";
import { timeAgo } from "@/components/timeAgo";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useDevices, useSignOutDevice, type Device } from "./useDevices";

interface DeviceListProps {
  /** Signs out the one in hand; left out where the page does so itself. */
  onSignOutHere?: () => void;
}

const handheld = /iPhone|iPad|Android/;

function lastUsed({ this_device: current, last_used_at: at, signed_in_at: since }: Device): string {
  return current ? "This device" : `Used ${timeAgo(new Date(at ?? since))}`;
}

/** Every device this account is signed in on, with signing each one out. */
export function DeviceList({ onSignOutHere }: DeviceListProps) {
  const devices = useDevices();
  const signOut = useSignOutDevice();
  return (
    <PageState part status={pageStatusOf(devices)} onRetry={() => void devices.refetch()}>
      <ListSection title="Devices" count={devices.data?.length}>
        {devices.data?.map((device) => {
          const name = device.name ?? "Unknown device";
          const Icon = handheld.test(name) ? IconDeviceMobile : IconDeviceLaptop;
          return (
            <MarkRow
              key={device.id}
              mark={
                <Mark>
                  <Icon size={20} />
                </Mark>
              }
              name={name}
              detail={lastUsed(device)}
            >
              {device.this_device ? (
                onSignOutHere && <Button onClick={onSignOutHere}>Sign out</Button>
              ) : (
                <Button aria-label={`Sign out ${name}`} onClick={() => signOut.mutate(device.id)}>
                  Sign out
                </Button>
              )}
            </MarkRow>
          );
        })}
      </ListSection>
    </PageState>
  );
}
