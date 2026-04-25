"use client";

import { useEffect, useMemo, useState } from "react";

type Lang = "ar" | "en";
type Theme = "light" | "dark";

type Order = {
  id: number;
  customer: string;
  phone: string;
  plate: string;
  vehicleType: string;
  service: string;
  notes: string;
  worker: string;
  payment: string;
  status: string;
  price: number;
  source: string;
  createdAt: string;
  bookingDate: string;
  bookingTime: string;
};

const SERVICE_PRICES: Record<string, number> = {
  "غسيل خارجي": 25,
  "غسيل داخلي": 20,
  "غسيل كامل": 45,
  "VIP": 80,
  "تلميع": 120,
};

const SERVICES_EN: Record<string, string> = {
  "غسيل خارجي": "Exterior Wash",
  "غسيل داخلي": "Interior Wash",
  "غسيل كامل": "Full Wash",
  "VIP": "VIP",
  "تلميع": "Polishing",
};

const VEHICLE_TYPES = ["سيدان", "جيب", "بيك أب", "فان", "أخرى"];

const VEHICLE_EN: Record<string, string> = {
  "سيدان": "Sedan",
  "جيب": "SUV",
  "بيك أب": "Pickup",
  "فان": "Van",
  "أخرى": "Other",
};

const MAX_CARS_PER_SLOT = 6;

const TIME_SLOTS = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
];

const text = {
  ar: {
    title: "حجز غسيل السيارات",
    subtitle: "أوقات العمل من 8:00 صباحًا إلى 8:00 مساءً — كل حجز 30 دقيقة — الحد الأقصى 6 سيارات لكل موعد",
    customerName: "اسم العميل",
    phone: "رقم الجوال",
    plate: "رقم اللوحة",
    vehicleType: "نوع السيارة",
    service: "الخدمة المطلوبة",
    date: "تاريخ الحجز",
    time: "وقت الحجز",
    notes: "ملاحظات",
    price: "السعر التقديري",
    submit: "تأكيد الحجز",
    clear: "مسح البيانات",
    success: "تم حجز موعد غسيل السيارة بنجاح",
    required: "فضلاً عبئ جميع البيانات المطلوبة",
    full: "هذا الموعد ممتلئ، الرجاء اختيار وقت آخر",
    remaining: "المتبقي",
    fullSlot: "ممتلئ",
    adminLink: "صفحة الإدارة",
    lang: "English",
    dark: "الوضع الليلي",
    light: "الوضع الفاتح",
    logoAlt: "شعار المغسلة",
  },
  en: {
    title: "Car Wash Booking",
    subtitle: "Working hours from 8:00 AM to 8:00 PM — every booking is 30 minutes — maximum 6 cars per slot",
    customerName: "Customer Name",
    phone: "Mobile Number",
    plate: "Plate Number",
    vehicleType: "Vehicle Type",
    service: "Required Service",
    date: "Booking Date",
    time: "Booking Time",
    notes: "Notes",
    price: "Estimated Price",
    submit: "Confirm Booking",
    clear: "Clear",
    success: "Your car wash booking has been submitted successfully",
    required: "Please fill in all required fields",
    full: "This slot is full, please select another time",
    remaining: "Remaining",
    fullSlot: "Full",
    adminLink: "Admin Page",
    lang: "العربية",
    dark: "Dark Mode",
    light: "Light Mode",
    logoAlt: "Car Wash Logo",
  },
};

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTime(time: string, lang: Lang) {
  const [hourStr, minute] = time.split(":");
  const hour = Number(hourStr);
  if (lang === "en") {
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    return `${displayHour}:${minute} ${period}`;
  }
  const period = hour >= 12 ? "م" : "ص";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${period}`;
}

function getSlotCount(orders: Order[], date: string, time: string) {
  return orders.filter((order) => order.bookingDate === date && order.bookingTime === time).length;
}

export default function CustomerPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [lang, setLang] = useState<Lang>("ar");
  const [theme, setTheme] = useState<Theme>("light");
  const [success, setSuccess] = useState("");
  const t = text[lang];

  const [form, setForm] = useState({
    customer: "",
    phone: "",
    plate: "",
    vehicleType: "سيدان",
    service: "غسيل كامل",
    notes: "",
    bookingDate: getTodayDate(),
    bookingTime: "08:00",
  });

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("orders") || "[]");
    setOrders(saved);
    const savedTheme = localStorage.getItem("theme") as Theme | null;
    const savedLang = localStorage.getItem("lang") as Lang | null;
    if (savedTheme) setTheme(savedTheme);
    if (savedLang) setLang(savedLang);
  }, []);

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    localStorage.setItem("lang", lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  const availableSlots = useMemo(() => {
    return TIME_SLOTS.map((time) => {
      const count = getSlotCount(orders, form.bookingDate, time);
      return {
        time,
        count,
        remaining: MAX_CARS_PER_SLOT - count,
        full: count >= MAX_CARS_PER_SLOT,
      };
    });
  }, [orders, form.bookingDate]);

  const saveOrders = (updatedOrders: Order[]) => {
    setOrders(updatedOrders);
    localStorage.setItem("orders", JSON.stringify(updatedOrders));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.customer || !form.phone || !form.plate || !form.bookingDate || !form.bookingTime) {
      alert(t.required);
      return;
    }

    const slotCount = getSlotCount(orders, form.bookingDate, form.bookingTime);
    if (slotCount >= MAX_CARS_PER_SLOT) {
      alert(t.full);
      return;
    }

    const newOrder: Order = {
      id: Date.now(),
      customer: form.customer,
      phone: form.phone,
      plate: form.plate,
      vehicleType: form.vehicleType,
      service: form.service,
      notes: form.notes,
      bookingDate: form.bookingDate,
      bookingTime: form.bookingTime,
      worker: "",
      payment: "كاش",
      status: "في الانتظار",
      price: SERVICE_PRICES[form.service],
      source: "customer",
      createdAt: new Date().toLocaleString(lang === "ar" ? "ar-SA" : "en-US"),
    };

    saveOrders([newOrder, ...orders]);

    setForm({
      customer: "",
      phone: "",
      plate: "",
      vehicleType: "سيدان",
      service: "غسيل كامل",
      notes: "",
      bookingDate: getTodayDate(),
      bookingTime: "08:00",
    });

    setSuccess(t.success);
    setTimeout(() => setSuccess(""), 3000);
  };

  const resetForm = () => {
    setForm({
      customer: "",
      phone: "",
      plate: "",
      vehicleType: "سيدان",
      service: "غسيل كامل",
      notes: "",
      bookingDate: getTodayDate(),
      bookingTime: "08:00",
    });
  };

  return (
    <main className={`page ${theme}`}>
      <div className="container">
        <header className="header">
          <div className="brand">
            <img src="/logo.png" alt={t.logoAlt} className="logo" onError={(e) => ((e.currentTarget.style.display = "none"))} />
            <div>
              <h1>{t.title}</h1>
              <p>{t.subtitle}</p>
            </div>
          </div>

          <div className="actions">
            <button className="secondaryBtn" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>
              {t.lang}
            </button>
            <button className="secondaryBtn" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
              {theme === "light" ? t.dark : t.light}
            </button>
            <a className="adminLink" href="/admin">{t.adminLink}</a>
          </div>
        </header>

        <section className="gridTwo">
          <div className="card">
            <form onSubmit={handleSubmit} className="form">
              <Input label={t.customerName} value={form.customer} onChange={(v) => setForm({ ...form, customer: v })} />
              <Input label={t.phone} value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
              <Input label={t.plate} value={form.plate} onChange={(v) => setForm({ ...form, plate: v })} />

              <div>
                <label>{t.vehicleType}</label>
                <select value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}>
                  {VEHICLE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {lang === "ar" ? type : VEHICLE_EN[type]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>{t.service}</label>
                <select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>
                  {Object.keys(SERVICE_PRICES).map((service) => (
                    <option key={service} value={service}>
                      {lang === "ar" ? service : SERVICES_EN[service]}
                    </option>
                  ))}
                </select>
              </div>

              <Input type="date" label={t.date} value={form.bookingDate} min={getTodayDate()} onChange={(v) => setForm({ ...form, bookingDate: v })} />

              <div>
                <label>{t.time}</label>
                <select value={form.bookingTime} onChange={(e) => setForm({ ...form, bookingTime: e.target.value })}>
                  {availableSlots.map((slot) => (
                    <option key={slot.time} value={slot.time} disabled={slot.full}>
                      {formatTime(slot.time, lang)} {slot.full ? `— ${t.fullSlot}` : `— ${t.remaining} ${slot.remaining}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>{t.notes}</label>
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>

              <div className="priceBox">
                {t.price}: <strong>{SERVICE_PRICES[form.service]} SAR</strong>
              </div>

              <div className="buttons">
                <button className="primaryBtn" type="submit">{t.submit}</button>
                <button className="secondaryBtn" type="button" onClick={resetForm}>{t.clear}</button>
              </div>

              {success && <div className="success">{success}</div>}
            </form>
          </div>

          <div className="card">
            <h2>{lang === "ar" ? "الخدمات المتاحة" : "Available Services"}</h2>
            <div className="services">
              {Object.entries(SERVICE_PRICES).map(([service, price]) => (
                <div className="serviceItem" key={service}>
                  <span>{lang === "ar" ? service : SERVICES_EN[service]}</span>
                  <strong>{price} SAR</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  min,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  min?: string;
}) {
  return (
    <div>
      <label>{label}</label>
      <input type={type} value={value} min={min} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}