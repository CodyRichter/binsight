import { Button } from "@mantine/core";
import { IconDeviceLaptop, IconDeviceMobile } from "@tabler/icons-react";
import { ButtonRow } from "@/components/ButtonRow";
import { Mark } from "@/components/Mark";
import { MarkList } from "@/components/MarkList";
import { MarkRow } from "@/components/MarkRow";
import { PageState } from "@/components/PageState";
import { timeAgo } from "@/components/timeAgo";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { useDevices, useSignOutDevice, type Device } from "./useDevices";

const handheld = /iPhone|iPad|Android/;

function lastUsed({ this_device: current, last_used_at: at, signed_in_at: since }: Device): string {
  return current ? "This device" : `Used ${timeAgo(new Date(at ?? since))}`;
}

/** Every device this account is signed in on, with signing out the ones not in hand. */
export function DeviceList() {
  const devices = useDevices();
  const signOut = useSignOutDevice();
  return (
    <PageState part status={pageStatusOf(devices)} onRetry={() => void devices.refetch()}>
      <MarkList>
        {devices.data?.map((device) => {
          const name = device.name ?? "Unknown device";
          const Icon = handheld.test(name) ? IconDeviceMobile : IconDeviceLaptop;
          return (
            <MarkRow
              key={device.id}
              mark={
                <Mark>
                  <Icon size={22} />
                </Mark>
              }
              name={name}
              detail={lastUsed(device)}
            >
              {!device.this_device && (
                <ButtonRow slim>
                  <Button aria-label={`Sign out ${name}`} onClick={() => signOut.mutate(device.id)}>
                    Sign out
                  </Button>
                </ButtonRow>
              )}
            </MarkRow>
          );
        })}
      </MarkList>
    </PageState>
  );
}
