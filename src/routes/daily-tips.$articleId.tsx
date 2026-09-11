import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Clock3, MessageCircleHeart, Sparkles } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, Disclaimer, SectionTitle, SoftButton } from "@/components/kit";
import { IraNote } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { knowledgeCorner } from "@/lib/demo-data";
import { articleContext, askIraLink } from "@/lib/ask-ira-context";

export const Route = createFileRoute("/daily-tips/$articleId")({
  loader: ({ params }) => {
    const article = knowledgeCorner.find((a) => a.id === params.articleId);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Article not found — Ira" }, { name: "robots", content: "noindex" }],
      };
    }
    const { article } = loaderData;
    const description = article.intro.slice(0, 155);
    return {
      meta: [
        { title: `${article.title} — Ira` },
        { name: "description", content: description },
        { property: "og:title", content: `${article.title} — Ira` },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: SplitNotFoundComponent,
  component: ArticlePage,
});

export function SplitNotFoundComponent() {
  const openSidebar = useOpenSidebar();
  return (
    <div>
      <PageHeader title="Article" subtitle="This read isn't here" onOpenMenu={openSidebar} />
      <Card className="py-12 text-center">
        <p className="text-sm font-bold text-foreground">I couldn't find that article</p>
        <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
          It may have moved. Head back to Daily Tips and pick another read.
        </p>
        <Link
          to="/daily-tips"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-soft"
        >
          <ArrowLeft className="size-3.5" /> Back to Daily Tips
        </Link>
      </Card>
    </div>
  );
}

function ArticlePage() {
  const openSidebar = useOpenSidebar();
  const navigate = useNavigate();
  const { article } = Route.useLoaderData();

  const related = knowledgeCorner.filter((a) => a.id !== article.id).slice(0, 3);

  return (
    <div>
      <PageHeader
        title="Knowledge corner"
        subtitle={`${article.tag} · ${article.minutes} min read`}
        onOpenMenu={openSidebar}
      />

      <Link
        to="/daily-tips"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> All tips and reads
      </Link>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender px-2.5 py-1 text-[10px] font-bold text-lavender-foreground">
              <BookOpen className="size-3" /> {article.tag}
            </span>
            <h1 className="mt-3 text-xl font-extrabold leading-snug text-foreground">
              {article.title}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Clock3 className="size-3" /> {article.minutes} min read
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{article.intro}</p>

            <div className="mt-6 space-y-6">
              {article.sections.map((s) => (
                <section key={s.heading}>
                  <h2 className="text-sm font-extrabold text-foreground">{s.heading}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                  {s.points?.length ? (
                    <ul className="mt-2.5 space-y-1.5">
                      {s.points.map((p) => (
                        <li key={p} className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
                          <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>

            <Disclaimer className="mt-6" />
          </Card>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <Card>
            <SectionTitle
              icon={MessageCircleHeart}
              title="Ask Ira about this"
              sub="I'll answer with your baby in mind"
            />
            <div className="space-y-2">
              {article.askIra.map((q) => (
                <button
                  key={q}
                  onClick={() =>
                    navigate({
                      to: "/ask-ira",
                      search: askIraLink({ topic: "article", subject: article.title, ask: q }),
                    })
                  }
                  className="w-full rounded-xl border border-border bg-background p-3 text-left text-xs font-semibold leading-relaxed text-foreground transition hover:bg-muted"
                >
                  {q}
                </button>
              ))}
            </div>
            <SoftButton
              className="mt-3 w-full justify-center"
              onClick={() => navigate({ to: "/ask-ira", search: articleContext(article.title) })}
            >
              <Sparkles className="size-4" /> Ask something else
            </SoftButton>
          </Card>

          {related.length ? (
            <Card>
              <SectionTitle title="Read next" sub="Short and quiet, like this one" />
              <div className="space-y-2">
                {related.map((a) => (
                  <Link
                    key={a.id}
                    to="/daily-tips/$articleId"
                    params={{ articleId: a.id }}
                    className="block rounded-xl border border-border bg-background p-3 transition hover:bg-muted"
                  >
                    <p className="text-xs font-bold text-foreground">{a.title}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {a.tag} · {a.minutes} min read
                    </p>
                  </Link>
                ))}
              </div>
            </Card>
          ) : null}

          <IraNote>
            Reads like this are here for the quiet moments — nothing here replaces your
            pediatrician's advice.
          </IraNote>
        </div>
      </div>
    </div>
  );
}
