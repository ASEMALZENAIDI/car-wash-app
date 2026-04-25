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

const STATUS_OPTIONS = ["في الانتظار", "جاري الغسيل", "جاهزة", "تم التسليم"];
const PAYMENT_OPTIONS = ["كاش", "بطاقة", "تحويل"];

const STATUS_EN: Record<string, string> = {
  "في الانتظار": "Waiting",
  "جاري الغسيل": "Washing",
  "جاهزة": "Ready",
  "تم التسليم": "Delivered",
};

const PAYMENT_EN: Record<string, string> = {
  "كاش": "Cash",
  "بطاقة": "Card",
  "تحويل": "Transfer",
};

const SERVICE_EN: Record<string, string> = {
  "غسيل خارجي": "Exterior Wash",
  "غسيل داخلي": "Interior Wash",
  "غسيل كامل": "Full Wash",
  "VIP": "VIP",
  "تلميع": "Polishing",
};

const VEHICLE_EN: Record<string, string> = {
  "سيدان": "Sedan",
  "جيب": "SUV",
  "بيك أب": "Pickup",
  "فان": "Van",
  "أخرى": "Other",
};

const text = {
  ar: {
    title: "صفحة الإدارة",
    subtitle: "إدارة الحجوزات ومتابعة حالة السيارات",
    customerPage: "صفحة العميل",
    search: "ابحث باسم العميل أو رقم اللوحة أو التاريخ أو الوقت",
    waiting: "في الانتظار",
    washing: "جاري الغسيل",
    ready: "جاهزة",
    delivered: "تم التسليم",
    customer: "العميل",
    phone: "الجوال",
    plate: "رقم اللوحة",
    vehicleType: "نوع السيارة",
    service: "الخدمة",
    price: "السعر",
    bookingDate: "تاريخ الحجز",
    bookingTime: "وقت الحجز",
    createdAt: "وقت التسجيل",
    source: "المصدر",
    notes: "ملاحظات",
    status: "الحالة",
    worker: "العامل المسؤول",
    payment: "طريقة الدفع",
    delete: "حذف الحجز",
    noOrders: "لا توجد حجوزات حالياً",
    lang: "English",
    dark: "الوضع الليلي",
    light: "الوضع الفاتح",
    customerSource: "العميل",
    adminSource: "الإدارة",
    logoAlt: "شعار المغسلة",
    export: "تصدير CSV",
  },
  en: {
    title: "Admin Page",
    subtitle: "Manage bookings and track car status",
    customerPage: "Customer Page",
    search: "Search by customer, plate, date, or time",
    waiting: "Waiting",
    washing: "Washing",
    ready: "Ready",
    delivered: "Delivered",
    customer: "Customer",
    phone: "Phone",
    plate: "Plate Number",
    vehicleType: "Vehicle Type",
    service: "Service",
    price: "Price",
    bookingDate: "Booking Date",
    bookingTime: "Booking Time",
    createdAt: "Created At",
    source: "Source",
    notes: "Notes",
    status: "Status",
    worker: "Worker",
    payment: "Payment",
    delete: "Delete Booking",
    noOrders: "No bookings yet",
    lang: "العربية",
    dark: "Dark Mode",
    light: "Light Mode",
    customerSource: "Customer",
    adminSource: "Admin",
    logoAlt: "Car Wash Logo",
    export: "Export CSV",
  },
};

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

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [lang, setLang] = useState<Lang>("ar");
  const [theme, setTheme] = useState<Theme>("light");
  const t = text[lang];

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

  const saveOrders = (updatedOrders: Order[]) => {
    setOrders(updatedOrders);
    localStorage.setItem("orders", JSON.stringify(updatedOrders));
  };

  const updateOrder = (id: number, field: keyof Order, value: string) => {
    const updated = orders.map((order) =>
      order.id === id ? { ...order, [field]: value } : order
    );
    saveOrders(updated);
  };

  const deleteOrder = (id: number) => {
    const updated = orders.filter((order) => order.id !== id);
    saveOrders(updated);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) =>
      `${order.customer} ${order.phone} ${order.plate} ${order.service} ${order.status} ${order.bookingDate} ${order.bookingTime}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [orders, search]);

  const stats = useMemo(() => ({
    waiting: orders.filter((o) => o.status === "في الانتظار").length,
    washing: orders.filter((o) => o.status === "جاري الغسيل").length,
    ready: orders.filter((o) => o.status === "جاهزة").length,
    delivered: orders.filter((o) => o.status === "تم التسليم").length,
    revenue: orders.filter((o) => o.status === "تم التسليم").reduce((sum, o) => sum + (o.price || 0), 0),
  }), [orders]);

  const exportCSV = () => {
    const headers = [
      t.customer, t.phone, t.plate, t.vehicleType, t.service, t.price,
      t.bookingDate, t.bookingTime, t.status, t.worker, t.payment, t.notes
    ];

    const rows = orders.map((o) => [
      o.customer, o.phone, o.plate, o.vehicleType, o.service, o.price,
      o.bookingDate, o.bookingTime, o.status, o.worker, o.payment, o.notes
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "car-wash-bookings.csv";
    link.click();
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
            <button className="secondaryBtn" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>{t.lang}</button>
            <button className="secondaryBtn" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
              {theme === "light" ? t.dark : t.light}
            </button>
            <button className="secondaryBtn" onClick={exportCSV}>{t.export}</button>
            <a className="adminLink" href="/">{t.customerPage}</a>
          </div>
        </header>

        <section className="stats">
          <StatCard title={t.waiting} value={stats.waiting} />
          <StatCard title={t.washing} value={stats.washing} />
          <StatCard title={t.ready} value={stats.ready} />
          <StatCard title={t.delivered} value={stats.delivered} />
        </section>

        <div className="card">
          <input
            placeholder={t.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <section className="orders">
          {filteredOrders.length === 0 ? (
            <div className="card">{t.noOrders}</div>
          ) : (
            filteredOrders.map((order) => (
              <article className="card orderCard" key={order.id}>
                <div className="orderHeader">
                  <h2>{order.plate}</h2>
                  <span className="badge">{lang === "ar" ? order.status : STATUS_EN[order.status]}</span>
                </div>

                <div className="details">
                  <Info label={t.customer} value={order.customer} />
                  <Info label={t.phone} value={order.phone} />
                  <Info label={t.vehicleType} value={lang === "ar" ? order.vehicleType : VEHICLE_EN[order.vehicleType]} />
                  <Info label={t.service} value={lang === "ar" ? order.service : SERVICE_EN[order.service]} />
                  <Info label={t.price} value={`${order.price} SAR`} />
                  <Info label={t.bookingDate} value={order.bookingDate} />
                  <Info label={t.bookingTime} value={formatTime(order.bookingTime, lang)} />
                  <Info label={t.createdAt} value={order.createdAt} />
                  <Info label={t.source} value={order.source === "customer" ? t.customerSource : t.adminSource} />
                  <Info label={t.notes} value={order.notes || "-"} />
                </div>

                <div className="adminControls">
                  <div>
                    <label>{t.status}</label>
                    <select value={order.status} onChange={(e) => updateOrder(order.id, "status", e.target.value)}>
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {lang === "ar" ? status : STATUS_EN[status]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label>{t.worker}</label>
                    <input value={order.worker} onChange={(e) => updateOrder(order.id, "worker", e.target.value)} />
                  </div>

                  <div>
                    <label>{t.payment}</label>
                    <select value={order.payment} onChange={(e) => updateOrder(order.id, "payment", e.target.value)}>
                      {PAYMENT_OPTIONS.map((payment) => (
                        <option key={payment} value={payment}>
                          {lang === "ar" ? payment : PAYMENT_EN[payment]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button className="dangerBtn" onClick={() => deleteOrder(order.id)}>{t.delete}</button>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="statCard">
      <p>{title}</p>
      <strong>{value}</strong>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string | number }) {
  return (
    <p>
      <strong>{label}: </strong>
      {value}
    </p>
  );
}