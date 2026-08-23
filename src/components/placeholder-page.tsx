/**
 * Gentle placeholder for the five screens whose designs arrive in stage 2.
 */
import { Link } from "@tanstack/react-router";

import { PageHeader } from "./page-header";
import { Card, PrimaryButton } from "./kit";
import babySleeping from "@/assets/brand/baby-sleeping.png";

export function PlaceholderPage({
  title,
  subtitle,
  message,
}: {
  title: string;
  subtitle: string;
  message: string;
}) {
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />
      <Card className="flex flex-col items-center gap-4 py-14 text-center">
        <img
          src={babySleeping}
          alt=""
          width={640}
          height={640}
          loading="lazy"
          className="size-40 object-contain"
        />
        <div>
          <h2 className="text-lg font-bold text-foreground">Resting for now</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{message}</p>
        </div>
        <Link to="/">
          <PrimaryButton>Back to today</PrimaryButton>
        </Link>
      </Card>
    </div>
  );
}
