// src/app/client/request/page.tsx
"use client";

import React, { useState, useEffect, useCallback, useTransition } from "react";
import {
  ArrowRight,
  Building2,
  ImageIcon,
  Loader2,
  Send,
  RotateCcw,
  X,
} from "lucide-react";
import Image from "next/image";
import Header from "@/components/Header";
import Dropdown from "@/components/Dropdown";
import { useRouter } from "next/navigation";
import { createRequest } from "./actions";
import { toast } from "react-toastify"; // ✅ استيراد toast
import { ToastContainer } from "react-toastify"; // ✅ استيراد ToastContainer (مؤقت)

export default function RequestForm() {
  const [branchName, setBranchName] = useState("جارٍ التحميل...");
  const [cityId, setCityId] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const [titleError, setTitleError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");
  const [jobError, setJobError] = useState("");
  const [imagesError, setImagesError] = useState("");

  const fetchInitialData = useCallback(async () => {
    try {
      const res = await fetch("/api/client/user");
      const data = await res.json();
      if (!res.ok) {
        router.push("/login");
        return;
      }
      setBranchName(data.branchName);
      setCityId(data.cityId);
      setJobs(data.jobs || []);
    } catch (err) {
      console.error("فشل جلب البيانات:", err);
      router.push("/login");
    }
  }, [router]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const handleImagePick = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 3) {
      setImagesError("لا يمكن إضافة أكثر من 3 صور");
      return;
    }

    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...newImages]);
    setImagesError("");
  };

  const removeImage = (index) => {
    const toRemove = images[index];
    if (toRemove?.preview) {
      URL.revokeObjectURL(toRemove.preview);
    }
    const updated = [...images];
    updated.splice(index, 1);
    setImages(updated);
    setImagesError(""); // لا تُظهر خطأ حتى لو كانت الصور فارغة
    // if (updated.length === 0) {
    //   setImagesError("يجب إضافة صورة واحدة على الأقل");
    // } else {
    //   setImagesError("");
    // }
  };

  const cleanupImages = () => {
    images.forEach((img) => {
      if (img.preview) {
        URL.revokeObjectURL(img.preview);
      }
    });
    setImages([]);
    setImagesError("");
  };

  const handleSubmit = async () => {
    let hasError = false;

    if (!title.trim()) {
      setTitleError("العنوان مطلوب");
      hasError = true;
    } else if (title.trim().length < 5) {
      setTitleError("العنوان يجب أن يكون أكثر من 5 أحرف");
      hasError = true;
    } else {
      setTitleError("");
    }

    if (!description.trim()) {
      setDescriptionError("الوصف مطلوب");
      hasError = true;
    } else if (description.trim().length < 10) {
      setDescriptionError("الوصف يجب أن يكون أكثر من 10 أحرف");
      hasError = true;
    } else {
      setDescriptionError("");
    }

    if (!selectedJob) {
      setJobError("اختر نوع الصيانة");
      hasError = true;
    } else {
      setJobError("");
    }

    // if (images.length === 0) {
    //   setImagesError("يجب إضافة صورة واحدة على الأقل");
    //   hasError = true;
    // } else {
    //   setImagesError("");
    // }

    if (hasError) return;

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("title", title);
        formData.append("description", description);
        formData.append("cityId", cityId);
        formData.append("jobId", selectedJob);

        images.forEach((img) => {
          formData.append("images", img.file);
        });

        const result = await createRequest(formData);

        if (result.success && result.requestId) {
          // ✅ نجاح: استخدام toast
          toast.success("✅ تم إرسال الطلب والصور بنجاح!");
          setTitle("");
          setDescription("");
          setSelectedJob("");
          cleanupImages();
          router.push("/client");
        } else {
          // ❌ فشل: استخدام toast
          toast.error(result.error || "فشل إنشاء الطلب");
        }
      } catch (err) {
        console.error("خطأ في إرسال الطلب:", err);
        toast.error(err.message || "فشل إنشاء الطلب");
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header pageTitle="إنشاء طلب صيانة">
        <button onClick={() => router.back()}>
          <ArrowRight className="text-white" />
        </button>
      </Header>

      <main className="flex-1 p-4 sm:p-6">
        <div className="bg-surface rounded-2xl shadow-lg p-6 max-w-md mx-auto">
          {/* اسم الفرع */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-text">
              الفرع
            </label>
            <div className="flex items-center border border-surface rounded-lg px-3 py-2 bg-input-background">
              <Building2 className="w-5 h-5 text-hint ml-2" />
              <input
                value={branchName}
                readOnly
                disabled
                className="flex-1 bg-transparent outline-none text-text"
              />
            </div>
          </div>

          {/* نوع الصيانة */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-text">
              نوع الصيانة
            </label>
            <div
              className={`rounded-lg ${
                jobError
                  ? "border border-error"
                  : "border border-surface focus-within:border-primary"
              }`}
            >
              <Dropdown
                items={jobs}
                selectedId={selectedJob}
                onSelect={(id) => {
                  setSelectedJob(id);
                  if (jobError) setJobError("");
                }}
                placeholder="اختر نوع الصيانة"
                className="w-full"
              />
            </div>
            {jobError && <p className="text-xs text-error mt-1">{jobError}</p>}
          </div>

          {/* العنوان */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-text">
              عنوان المشكلة
            </label>
            <input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError) setTitleError("");
              }}
              className={`w-full px-3 py-2 rounded-lg bg-input-background text-text outline-none ${
                titleError
                  ? "border border-error"
                  : "border border-surface focus:border-primary"
              }`}
              placeholder="أدخل عنواناً واضحاً للمشكلة"
            />
            {titleError && (
              <p className="text-xs text-error mt-1">{titleError}</p>
            )}
          </div>

          {/* الوصف */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-text">
              الوصف
            </label>
            <textarea
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (descriptionError) setDescriptionError("");
              }}
              rows={3}
              className={`w-full px-3 py-2 rounded-lg bg-input-background text-text outline-none ${
                descriptionError
                  ? "border border-error"
                  : "border border-surface focus:border-primary"
              }`}
              placeholder="صف المشكلة بالتفصيل..."
            />
            {descriptionError && (
              <p className="text-xs text-error mt-1">{descriptionError}</p>
            )}
          </div>

          {/* الصور */}
          <div className="mb-4">
            <div className="flex gap-3 mb-2">
              <label className="flex-1">
                <div
                  className={`flex items-center justify-center rounded-lg px-3 py-2 bg-input-background cursor-pointer ${
                    imagesError
                      ? "border border-error"
                      : "border border-surface focus-within:border-primary"
                  }`}
                >
                  <ImageIcon className="w-5 h-5 mr-2 text-hint" />
                  اختر صورة
                </div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={handleImagePick}
                />
              </label>
            </div>

            <p className="text-xs text-secondary-text mt-1">
              الصور المرفقة ({images.length}/3)
            </p>

            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-3">
                {images.map((img, i) => (
                  <div key={i} className="relative">
                    <Image
                      src={img.preview}
                      alt={`preview-${i}`}
                      width={300}
                      height={150}
                      className="rounded-lg border object-cover w-full h-auto"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 bg-error text-text-header rounded-full p-1"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {imagesError && (
              <p className="text-xs text-error mt-1">{imagesError}</p>
            )}
          </div>

          {/* الأزرار */}
          <div className="flex flex-col-reverse sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => {
                setTitle("");
                setDescription("");
                setSelectedJob("");
                cleanupImages();
                setTitleError("");
                setDescriptionError("");
                setJobError("");
                setImagesError("");
              }}
              className="sm:flex-1 bg-secondary text-text-header py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <RotateCcw size={16} /> إعادة تعيين
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isPending}
              className={`sm:flex-[2] py-2 rounded-lg flex items-center justify-center gap-2 ${
                isPending
                  ? "bg-gray-400 text-text"
                  : "bg-primary text-text-header"
              } transition`}
            >
              {isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Send size={16} /> إرسال الطلب
                </>
              )}
            </button>
          </div>
        </div>
      </main>

      {/* ✅ ToastContainer - أضفه هنا مؤقتًا إذا لم يكن موجودًا في layout.tsx */}
      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar
        newestOnTop={false}
        closeOnClick
        rtl={true}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
}
