-- Store verification uploads in the database so they survive on Vercel.
ALTER TABLE "documents" ADD COLUMN "content" BYTEA;
