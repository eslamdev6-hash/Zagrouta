import type { PageDraftInput, PaymentMethod } from '../types';

export const HANDLE_PATTERN = /^@[a-zA-Z0-9._-]+$/;
export const PHONE_PATTERN = /^[0-9+\-\s]+$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SAFE_LOCAL_IMAGE_PATTERN = /^\/src\/assets\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/;
export const SAFE_HTTPS_URL_PATTERN = /^https:\/\/[^\s]+$/;

export function validatePageDraft(draft: PageDraftInput): string | null {
  const title = draft.title.trim();
  if (title.length < 4 || title.length > 100) {
    return 'عنوان الصفحة يجب أن يكون بين 4 و100 حرف.';
  }
  const handle = draft.handle.trim();
  if (handle.length < 2 || handle.length > 50 || !HANDLE_PATTERN.test(handle)) {
    return 'معرّف الحساب يجب أن يبدأ بـ @ ويحتوي على أحرف إنجليزية وأرقام أو نقاط فقط.';
  }
  if (!Number.isFinite(draft.price) || draft.price < 100 || draft.price > 50_000_000) {
    return 'السعر يجب أن يكون بين 100 و50,000,000 ج.م.';
  }
  if (!Number.isFinite(draft.followers) || draft.followers < 100 || draft.followers > 500_000_000) {
    return 'عدد المتابعين يجب أن يكون 100 على الأقل.';
  }
  if (
    !Number.isFinite(draft.engagementRate) ||
    draft.engagementRate < 0 ||
    draft.engagementRate > 100
  ) {
    return 'معدل التفاعل يجب أن يكون بين 0 و100%.';
  }
  if (
    !Number.isFinite(draft.monthlyReach) ||
    draft.monthlyReach < 0 ||
    draft.monthlyReach > 1_000_000_000
  ) {
    return 'الوصول الشهري غير صالح.';
  }
  const audienceCountry = draft.audienceCountry.trim();
  if (audienceCountry.length < 2 || audienceCountry.length > 40) {
    return 'يرجى تحديد بلد الجمهور الأساسي (2 إلى 40 حرفاً).';
  }
  if (!Number.isFinite(draft.createdYear) || draft.createdYear < 2005 || draft.createdYear > 2030) {
    return 'سنة الإنشاء غير صالحة.';
  }
  const transferMethod = draft.transferMethod.trim();
  if (transferMethod.length < 3 || transferMethod.length > 120) {
    return 'يرجى توضيح طريقة نقل الملكية.';
  }
  const description = draft.description.trim();
  if (description.length < 10 || description.length > 1000) {
    return 'وصف الصفحة يجب أن يكون بين 10 و1000 حرف.';
  }
  const imageUrl = draft.imageUrl.trim();
  if (
    imageUrl !== '' &&
    (imageUrl.length > 300 ||
      (!SAFE_LOCAL_IMAGE_PATTERN.test(imageUrl) && !SAFE_HTTPS_URL_PATTERN.test(imageUrl)))
  ) {
    return 'رابط الصورة غير صالح. استخدم أحد الأغلفة المقترحة أو رابط https آمن.';
  }
  return null;
}

export interface CheckoutFormInput {
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  paymentMethod: PaymentMethod;
  notes: string;
}

export function validateCheckoutForm(input: CheckoutFormInput): string | null {
  const name = input.buyerName.trim();
  if (name.length < 2 || name.length > 80) {
    return 'يرجى كتابة الاسم الكامل (حرفين على الأقل).';
  }
  const phone = input.buyerPhone.trim();
  if (phone.length < 8 || phone.length > 24 || !PHONE_PATTERN.test(phone)) {
    return 'يرجى إدخال رقم هاتف أو واتساب صحيح (أرقام فقط).';
  }
  const email = input.buyerEmail.trim();
  if (email.length < 5 || email.length > 120 || !EMAIL_PATTERN.test(email)) {
    return 'يرجى إدخال بريد إلكتروني صحيح.';
  }
  if (input.notes.trim().length > 500) {
    return 'الملاحظات يجب ألا تتجاوز 500 حرف.';
  }
  return null;
}
