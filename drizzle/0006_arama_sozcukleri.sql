CREATE TABLE "search_terms" (
	"term" text NOT NULL,
	"lang" text NOT NULL,
	"hits" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "search_terms_term_lang_pk" PRIMARY KEY("term","lang")
);
--> statement-breakpoint
ALTER TABLE "search_terms" ENABLE ROW LEVEL SECURITY;