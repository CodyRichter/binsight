import { Navigate, useLocation } from "react-router";
import { GateFrame } from "@/components/GateFrame";
import { PageState } from "@/components/PageState";
import { pageStatusOf } from "@/lib/api/pageStatus";
import { ChoosePasswordForm } from "./ChoosePasswordForm";
import { LinkOver } from "./LinkOver";
import { isLinkOver, usePasswordLink, useUsePasswordLink } from "./usePasswordLink";

/** Where a password link opens: whose account it is, and choosing its password. */
export function ChoosePassword() {
  const secret = useLocation().hash.slice(1);
  const link = usePasswordLink(secret);
  const choose = useUsePasswordLink();
  if (choose.isSuccess) return <Navigate replace to="/" />;
  if (isLinkOver(link.error) || isLinkOver(choose.error)) return <LinkOver />;
  return (
    <GateFrame>
      <PageState status={pageStatusOf(link)} onRetry={() => void link.refetch()}>
        {link.data && <ChoosePasswordForm secret={secret} link={link.data} choose={choose} />}
      </PageState>
    </GateFrame>
  );
}
