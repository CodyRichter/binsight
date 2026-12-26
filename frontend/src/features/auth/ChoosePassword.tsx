import { Button, Stack, TextInput } from "@mantine/core";
import { useState } from "react";
import { Navigate, useLocation } from "react-router";
import { GateFrame } from "@/components/GateFrame";
import { PageState } from "@/components/PageState";
import { PasswordField } from "@/components/PasswordField";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { LinkOver } from "./LinkOver";
import { isLinkOver, usePasswordLink, useUsePasswordLink } from "./usePasswordLink";

/** Where a password link opens: whose account it is, and choosing its password. */
export function ChoosePassword() {
  const secret = useLocation().hash.slice(1);
  const link = usePasswordLink(secret);
  const choose = useUsePasswordLink();
  const [password, setPassword] = useState("");
  if (choose.isSuccess) return <Navigate replace to="/" />;
  if (isLinkOver(link.error) || isLinkOver(choose.error)) return <LinkOver />;
  return (
    <GateFrame>
      <PageState status={pageStatusOf(link)} onRetry={() => void link.refetch()}>
        <Stack
          component="form"
          gap="lg"
          onSubmit={(event) => {
            event.preventDefault();
            if (!choose.isPending) choose.mutate({ secret, password });
          }}
        >
          <TextInput
            label="Username"
            autoComplete="username"
            readOnly
            value={link.data?.username ?? ""}
          />
          <PasswordField
            label="Password"
            autoFocus
            value={password}
            onChange={(typed) => {
              setPassword(typed);
              choose.reset();
            }}
            error={choose.error?.message}
          />
          <Button type="submit" variant="strong">
            Set password
          </Button>
        </Stack>
      </PageState>
    </GateFrame>
  );
}
