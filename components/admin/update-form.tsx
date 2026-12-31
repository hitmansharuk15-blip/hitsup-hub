"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  FileText,
  Music,
  PlayCircle,
  Plus,
  Save,
  Send,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createCategoryAction,
  createContentTypeAction,
} from "@/app/admin/actions";
import { cleanAudioTitle } from "@/lib/utils";
import type { Category, ContentType, ContentTypeOption, Update } from "@/types";

interface UploadedFile {
  name: string;
  url: string;
  size: number;
  type: string;
  ext: string;
}

export function AdminUpdateForm({
  categories,
  contentTypes: initialContentTypes,
  initial,
  initialCategorySlug,
}: {
  categories: Category[];
  contentTypes: ContentTypeOption[];
  initial?: Update;
  initialCategorySlug?: string;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEdit = Boolean(initial);

  const [categoryList, setCategoryList] = useState<Category[]>(categories);
  const [contentTypeList, setContentTypeList] =
    useState<ContentTypeOption[]>(initialContentTypes);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [content, setContent] = useState(initial?.content ?? initial?.excerpt ?? "");
  const [contentType, setContentType] = useState<string>(
    initial?.contentType ?? initialContentTypes[0]?.value ?? "ARTICLE"
  );
  const [categorySlug, setCategorySlug] = useState(
    initial?.categorySlug ??
      (initialCategorySlug &&
      categories.some((c) => c.slug === initialCategorySlug)
        ? initialCategorySlug
        : categories[0]?.slug ?? "technology")
  );
  const [version, setVersion] = useState(initial?.version ?? "");
  const [platform, setPlatform] = useState(initial?.platform ?? "");
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [trending, setTrending] = useState(initial?.trending ?? false);
  const [editorsPick, setEditorsPick] = useState(initial?.editorsPick ?? false);

  // Inline custom category state
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDesc, setNewCategoryDesc] = useState("");
  const [newCategoryParent, setNewCategoryParent] = useState<string>("");
  const [addingCategory, startCategoryTransition] = useTransition();

  // Inline custom content type state
  const [showAddType, setShowAddType] = useState(false);
  const [newTypeLabel, setNewTypeLabel] = useState("");
  const [addingType, startTypeTransition] = useTransition();

  const [thumbnailUrl, setThumbnailUrl] = useState(initial?.thumbnailUrl ?? "");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>(() => {
    if (initial?.fileUrl && initial?.fileType) {
      return [
        {
          name: initial.fileName || initial.fileUrl.split("/").pop() || "attachment",
          url: initial.fileUrl,
          size: 0,
          type: "",
          ext: initial.fileType,
        },
      ];
    }
    return [];
  });

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<"draft" | "published" | null>(null);

  function autoSlug(val: string) {
    setTitle(val);
    if (!isEdit) {
      setSlug(
        val
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
      );
    }
  }

  function handleAddCategory() {
    if (!newCategoryName.trim()) {
      setError("Please enter a category name.");
      return;
    }
    setError("");

    startCategoryTransition(async () => {
      const res = await createCategoryAction({
        name: newCategoryName,
        description: newCategoryDesc,
        parentSlug: newCategoryParent || undefined,
      } as { name: string; description?: string; parentSlug?: string });

      if (res.error || !res.category) {
        setError(res.error || "Could not add category.");
        return;
      }

      const created = res.category;
      setCategoryList((prev) => [...prev, created]);
      setCategorySlug(created.slug);
      setNewCategoryName("");
      setNewCategoryDesc("");
      setNewCategoryParent("");
      setShowAddCategory(false);
    });
  }

  function handleAddContentType() {
    if (!newTypeLabel.trim()) {
      setError("Please enter a content type name.");
      return;
    }
    setError("");

    startTypeTransition(async () => {
      const res = await createContentTypeAction({ label: newTypeLabel });

      if (res.error || !res.contentType) {
        setError(res.error || "Could not add content type.");
        return;
      }

      const created = res.contentType;
      setContentTypeList((prev) => [...prev, created]);
      setContentType(created.value);
      setNewTypeLabel("");
      setShowAddType(false);
    });
  }

  /**
   * Direct upload to Supabase Storage via signed URL.
   * This avoids Vercel's read-only filesystem (EROFS) and 4.5MB request limit.
   */
  async function uploadFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploadError("");
    setUploading(true);

    try {
      const uploaded: UploadedFile[] = [];

      for (const file of files) {
        // 1. Get signed upload URL from server
        const metaRes = await fetch(
          `/api/upload-url?fileName=${encodeURIComponent(file.name)}`
        );
        const meta = await metaRes.json();

        if (!metaRes.ok) {
          throw new Error(meta.error || `Could not create upload URL for ${file.name}`);
        }

        // 2. Upload binary directly to Supabase Storage
        const putRes = await fetch(meta.signedUrl, {
          method: "PUT",
          headers: {
            "Content-Type": file.type || "application/octet-stream",
            "x-upsert": "true",
          },
          body: file,
        });

        if (!putRes.ok) {
          throw new Error(`Supabase upload failed (${putRes.status}) for ${file.name}`);
        }

        const ext = (file.name.split(".").pop() || "").toLowerCase();
        uploaded.push({
          name: file.name,
          url: meta.publicUrl,
          size: file.size,
          type: file.type || "application/octet-stream",
          ext: ext.toUpperCase(),
        });
      }

      setUploadedFiles((prev) => [...prev, ...uploaded]);

      // Auto-detect content type based on first uploaded file
      const firstExt = uploaded[0]?.ext;
      if (firstExt === "MP4") {
        setContentType("VIDEO");
      } else if (["MP3", "WAV", "M4A", "OGG"].includes(firstExt)) {
        setContentType("AUDIO");
      } else if (firstExt === "APK") {
        setContentType("APK");
      } else if (firstExt === "ZIP") {
        setContentType("RESOURCE");
      } else if (["PDF", "DOCX", "PPTX", "XLSX", "TXT"].includes(firstExt)) {
        setContentType("DOCUMENT");
      }

      // Auto-set thumbnail if an image was uploaded
      const firstImage = uploaded.find((f) =>
        ["JPG", "JPEG", "PNG", "WEBP"].includes(f.ext)
      );
      if (firstImage && !thumbnailUrl) {
        setThumbnailUrl(firstImage.url);
      }
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error ? err.message : "Upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  }

  function removeFile(url: string) {
    setUploadedFiles((prev) => prev.filter((f) => f.url !== url));
    if (thumbnailUrl === url) setThumbnailUrl("");
  }

  async function handleSave(status: "DRAFT" | "PUBLISHED") {
    setError("");
    if (!title.trim() || !slug.trim()) {
      setError("Title and URL slug are required.");
      return;
    }
    if (status === "PUBLISHED" && !excerpt.trim()) {
      setError("Short description is required to publish.");
      return;
    }

    setSaving(true);
    try {
      const primaryFile = uploadedFiles[0];
      const res = await fetch("/api/admin/updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: initial?.id,
          title,
          slug,
          excerpt,
          content,
          contentType: contentType as ContentType,
          categorySlug,
          version,
          platform,
          tags,
          featured,
          trending,
          editorsPick,
          status,
          thumbnailUrl,
          files: uploadedFiles.map((f) => ({
            name: f.name,
            url: f.url,
            size: f.size,
            ext: f.ext,
          })),
          fileName: primaryFile?.name,
          fileUrl: primaryFile?.url,
          fileType: primaryFile?.ext,
          fileSize: primaryFile
            ? `${Math.max(1, Math.round(primaryFile.size / 1024 / 1024))} MB`
            : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save update.");
        setSaving(false);
        return;
      }

      setDone(status === "PUBLISHED" ? "published" : "draft");
      router.push("/admin/updates");
      router.refresh();
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-heading text-lg font-bold text-navy">
              {isEdit ? "Edit Update" : "Create New Update"}
            </h2>
            <Link
              href="/admin/updates"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to updates
            </Link>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Title
              </span>
              <Input
                value={title}
                onChange={(e) => autoSlug(e.target.value)}
                placeholder="e.g. Next.js 16 Migration Guide"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                URL Slug
              </span>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="nextjs-16-migration-guide"
                className="font-mono text-xs"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Short Description (excerpt)
              </span>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="One or two sentences shown on cards and search results."
                className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-navy placeholder:text-slate-400 focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/20"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Full Description / Content
              </span>
              <textarea
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the full update content…"
                className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-navy placeholder:text-slate-400 focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/20"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Content Type */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Content Type
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddType((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-electric hover:underline"
                  >
                    <Plus className="h-3 w-3" /> Add new type
                  </button>
                </div>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-navy focus:border-electric focus:outline-none"
                >
                  {contentTypeList.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>

                {showAddType && (
                  <div className="mt-2 rounded-xl border border-border bg-ivory/70 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      New Content Type
                    </p>
                    <div className="mt-2 flex gap-2">
                      <Input
                        value={newTypeLabel}
                        onChange={(e) => setNewTypeLabel(e.target.value)}
                        placeholder="e.g. Mods / E-Book"
                        className="h-9 text-xs"
                      />
                      <Button
                        type="button"
                        size="sm"
                        disabled={addingType}
                        onClick={handleAddContentType}
                      >
                        {addingType ? "…" : "Add"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Category */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Category
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddCategory((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-electric hover:underline"
                  >
                    <Plus className="h-3 w-3" /> Add new category
                  </button>
                </div>
                <select
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-navy focus:border-electric focus:outline-none"
                >
                  {categoryList.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {showAddCategory && (
                  <div className="mt-2 space-y-2 rounded-xl border border-border bg-ivory/70 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      New Category
                    </p>
                    <Input
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="Category name (e.g. Tamil Music)"
                      className="h-9 text-xs"
                    />
                    <Input
                      value={newCategoryDesc}
                      onChange={(e) => setNewCategoryDesc(e.target.value)}
                      placeholder="Short description (optional)"
                      className="h-9 text-xs"
                    />
                    <select
                      value={newCategoryParent}
                      onChange={(e) => setNewCategoryParent(e.target.value)}
                      className="h-9 w-full rounded-xl border border-border bg-white px-3 text-xs text-navy focus:border-electric focus:outline-none"
                    >
                      <option value="">Parent: None (top-level)</option>
                      {categoryList
                        .filter((c) => c.slug === "music" || c.slug === "tamil-music" || c.slug === "hindi-music")
                        .map((c) => (
                          <option key={c.slug} value={c.slug}>
                            Parent: {c.name} (/{c.slug})
                          </option>
                        ))}
                    </select>
                    <Button
                      type="button"
                      size="sm"
                      disabled={addingCategory}
                      onClick={handleAddCategory}
                    >
                      {addingCategory ? "Adding…" : "Add Category"}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Version (optional)
                </span>
                <Input
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="1.0.0"
                  className="font-mono text-xs"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Platform (optional)
                </span>
                <Input
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  placeholder="Windows / Web / Android"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Tags (comma separated)
                </span>
                <Input
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="nextjs, react, tutorial"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Attachments */}
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <h3 className="font-heading text-base font-bold text-navy">
            Attachments / Files
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Upload videos (MP4), audio (MP3/WAV/M4A/OGG), images (JPG/PNG/WEBP), PDFs, ZIPs, APKs or DOCX. Files upload directly to Supabase Storage.
          </p>

          {uploadError && (
            <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {uploadError}
            </div>
          )}

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files?.length) uploadFiles(e.dataTransfer.files);
            }}
            className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-ivory/60 px-6 py-10 text-center"
          >
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-electric shadow-card">
              <UploadCloud className="h-6 w-6" />
            </span>
            <p className="mt-3 font-heading text-sm font-bold text-navy">
              {uploading ? "Uploading…" : "Drag & drop files here"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              MP3, WAV, M4A, OGG, JPG, PNG, WEBP, MP4, PDF, ZIP, APK, DOCX · max 50 MB each
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.gif,.mp4,.mp3,.wav,.m4a,.ogg,.pdf,.zip,.rar,.7z,.apk,.docx,.xlsx,.pptx,.txt"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) uploadFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              className="mt-4"
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? "Uploading…" : "Browse files"}
            </Button>
          </div>

          {uploadedFiles.length > 0 && (
            <div className="mt-5 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Uploaded ({uploadedFiles.length})
              </p>
              {uploadedFiles.map((f) => {
                const isImg = ["JPG", "JPEG", "PNG", "WEBP"].includes(f.ext);
                const isAudio = ["MP3", "WAV", "M4A", "OGG"].includes(f.ext);
                const isVideo = ["MP4", "WEBM", "MOV"].includes(f.ext);
                const displayName = isAudio ? cleanAudioTitle(f.name) : f.name;

                return (
                  <div
                    key={f.url}
                    className="flex items-center gap-3 rounded-xl border border-border bg-ivory/50 p-3"
                  >
                    {isImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={f.url}
                        alt={f.name}
                        className="h-11 w-11 rounded-lg object-cover"
                      />
                    ) : (
                      <span className="grid h-11 w-11 place-items-center rounded-lg bg-white text-purple-600">
                        {isAudio ? (
                          <Music className="h-5 w-5" />
                        ) : isVideo ? (
                          <PlayCircle className="h-5 w-5" />
                        ) : (
                          <FileText className="h-5 w-5" />
                        )}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy">
                        {displayName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {f.ext} ·{" "}
                        {f.size > 0
                          ? f.size > 1024 * 1024
                            ? `${(f.size / 1024 / 1024).toFixed(1)} MB`
                            : `${Math.round(f.size / 1024)} KB`
                          : "existing"}
                      </p>
                    </div>
                    {isImg && (
                      <button
                        type="button"
                        onClick={() => setThumbnailUrl(f.url)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          thumbnailUrl === f.url
                            ? "bg-electric text-white"
                            : "border border-border bg-white text-navy"
                        }`}
                      >
                        {thumbnailUrl === f.url ? "Thumbnail" : "Set thumb"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFile(f.url)}
                      aria-label="Remove file"
                      className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right publish panel */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <h3 className="font-heading text-base font-bold text-navy">
            Publishing options
          </h3>

          <div className="mt-4 space-y-3">
            <ToggleRow label="Featured update" checked={featured} onChange={setFeatured} />
            <ToggleRow label="Mark as trending" checked={trending} onChange={setTrending} />
            <ToggleRow label="Editor's pick" checked={editorsPick} onChange={setEditorsPick} />
          </div>

          {done && (
            <div className="mt-5 rounded-xl border border-emerald/30 bg-emerald/5 p-3 text-xs font-medium text-emerald">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4" />
                {done === "draft" ? "Draft saved" : "Published"}
              </span>
            </div>
          )}

          <div className="mt-5 grid gap-2">
            <Button
              type="button"
              disabled={saving || uploading}
              onClick={() => handleSave("PUBLISHED")}
              size="lg"
              className="w-full"
            >
              <Send className="h-4 w-4" />
              {saving ? "Saving…" : "Publish Immediately"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={saving || uploading}
              onClick={() => handleSave("DRAFT")}
              className="w-full"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving…" : "Save Draft"}
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <h3 className="font-heading text-sm font-bold text-navy">Preview card</h3>
          {thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnailUrl}
              alt="Thumbnail preview"
              className="mt-3 aspect-[16/10] w-full rounded-xl object-cover"
            />
          ) : null}
          <div className="mt-3 rounded-xl bg-ivory p-3">
            <p className="font-heading text-sm font-bold text-navy">
              {title || "Untitled update"}
            </p>
            <p className="mt-1 line-clamp-2 text-xs text-slate-500">
              {excerpt || "Short description will appear here."}
            </p>
            {uploadedFiles.length > 0 && (
              <p className="mt-2 text-[11px] font-semibold text-electric">
                Attachments: {uploadedFiles.length} file(s)
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-ivory/50 px-3.5 py-2.5 text-sm font-medium text-navy">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-border text-electric focus:ring-electric/30"
      />
    </label>
  );
}