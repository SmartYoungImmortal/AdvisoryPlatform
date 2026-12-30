"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";

import { DeleteProfileDialog } from "@/components/availability/delete-profile-dialog";
import { Button } from "@/components/ui/button";
import { availabilityApi, type AvailabilityProfile } from "@/lib/availability/api";
import { invalidate, useResource } from "@/lib/api/use-resource";

/** Deletes the schedule being edited. Offered only once no service is known to book from it. */
export function DeleteSchedule({ profile }: { readonly profile: AvailabilityProfile }) {
  const t = useTranslations("availability");
  const router = useRouter();
  const usage = useResource<Map<string, number>>(
    "advisors/me/services/by-schedule",
    useCallback((signal: AbortSignal) => availabilityApi.getProfileServiceUsage(signal), []),
  );
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setError(null);
    try {
      await availabilityApi.deleteProfile(profile.id);
      invalidate("availability/profiles");
      invalidate("advisors/me/services");
      invalidate("services/");
      router.push("/availability");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  if (!usage.data || usage.data.has(profile.id)) return null;

  return (
    <>
      <Button
        className="h-10 self-start rounded-full px-3 text-sm font-medium text-destructive hover:text-destructive"
        onClick={() => setAsking(true)}
        type="button"
        variant="ghost"
      >
        {t("delete")}
      </Button>
      {asking ? (
        <DeleteProfileDialog
          error={error}
          onCancel={() => {
            setAsking(false);
            setError(null);
          }}
          onDelete={() => void remove()}
          profileName={profile.name}
        />
      ) : null}
    </>
  );
}
