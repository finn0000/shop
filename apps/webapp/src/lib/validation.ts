import { z } from "zod";

export const ruPhoneSchema = z
  .string()
  .trim()
  .min(10, "Введите телефон")
  .transform((v) => v.replace(/[^\d+]/g, ""))
  .refine((v) => {
    const digits = v.replace(/\D/g, "");
    // допускаем 10-11 цифр, РФ обычно 11
    return digits.length === 10 || digits.length === 11;
  }, "Некорректный номер");

const optStr = () =>
  z.preprocess((v) => (v == null ? "" : String(v)), z.string().trim());

export const addressSchema = z.object({
  street: z.string().trim().min(2, "Укажите улицу"),
  house: z.string().trim().min(1, "Укажите дом"),
  building: optStr(),
  entrance: optStr(),
  floor: optStr(),
  apartment: optStr(),
});



export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Введите имя"),
  customerPhone: ruPhoneSchema,
  comment: optStr(),

  recipientIsOther: z.boolean().default(false),
  recipientName: optStr(),
  recipientPhone: optStr(),

  address: addressSchema,

  deliveryDate: z.string().trim().min(8, "Выберите дату"),
  deliverySlot: z.string().trim().min(3, "Выберите время"),
  asap: z.boolean().default(false),
}).superRefine((val, ctx) => {
  if (val.recipientIsOther) {
    if (val.recipientName.trim().length < 2) {
      ctx.addIssue({ code: "custom", path: ["recipientName"], message: "Введите имя получателя" });
    }
    if (val.recipientPhone.replace(/\D/g, "").length < 10) {
      ctx.addIssue({ code: "custom", path: ["recipientPhone"], message: "Введите телефон получателя" });
    }
  }
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;


