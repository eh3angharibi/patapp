import { mediaUrl } from "@/lib/media";
import { monogram, type RoleModel } from "@/lib/role-models";
import { TONES } from "@/lib/tones";
import { cn } from "@/lib/utils";

/**
 * A role model's round avatar: the photo uploaded in the admin panel, or the initials on the
 * model's colour while there is none. Size and text size come from `className`.
 */
export function RoleModelAvatar({
  model,
  photo,
  className,
}: {
  model: RoleModel;
  /** Media id of the uploaded photo, if any. */
  photo?: string | null;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full font-black",
        TONES[model.tone].hero,
        className,
      )}
      aria-hidden
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- served by our auth-checked route
        <img src={mediaUrl(photo)} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        monogram(model.name)
      )}
    </span>
  );
}
