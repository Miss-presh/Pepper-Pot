"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ShoppingCart, Plus, Minus, Sun, Moon, X, Flame, ChefHat, Bike,
  PackageCheck, CheckCircle2, ArrowLeft, MapPin, Phone, User, Clock,
} from "lucide-react";


const THEMES = {
  light: {
    bg: "#FEF4E8", surface: "#FFFFFF", surfaceAlt: "#FDE8C4",
    ink: "#180C05", muted: "#9A7055", border: "#F2CFA0",
    primary: "#0B7B3E", primarySoft: "#BDEACC", accent: "#E8460A",
    accentSoft: "#FDCFC4", overlay: "rgba(12,5,2,.5)",
  },
  dark: {
    bg: "#100804", surface: "#1C1008", surfaceAlt: "#150C05",
    ink: "#F8EDDA", muted: "#A87B58", border: "#2C1A0A",
    primary: "#22C55E", primarySoft: "#0A2E16", accent: "#F97316",
    accentSoft: "#3A1A06", overlay: "rgba(0,0,0,.7)",
  },
};

type Theme = typeof THEMES.light;

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

const MENU = [
  { id: "jollof",   cat: "Rice & Mains",    name: "Jollof Rice & Chicken",  desc: "Smoky party jollof, grilled chicken",   price: 3500, emoji: "🍚" },
  { id: "fried",    cat: "Rice & Mains",    name: "Fried Rice & Turkey",     desc: "Mixed veg fried rice, turkey wing",      price: 4000, emoji: "🍳" },
  { id: "ofada",    cat: "Rice & Mains",    name: "Ofada Rice & Sauce",      desc: "Local rice, rich ayamase sauce",         price: 3800, emoji: "🍛" },
  { id: "coconut",  cat: "Rice & Mains",    name: "Coconut Rice",            desc: "Creamy coconut rice, fried plantain",    price: 3200, emoji: "🥥" },

  { id: "egusi",    cat: "Soups & Swallow", name: "Egusi & Pounded Yam",     desc: "Melon seed soup, assorted meat",         price: 4200, emoji: "🫕" },
  { id: "afang",    cat: "Soups & Swallow", name: "Afang Soup & Eba",        desc: "Leafy Calabar soup, garri",              price: 4500, emoji: "🥬" },
  { id: "pepper",   cat: "Soups & Swallow", name: "Catfish Pepper Soup",     desc: "Spicy broth, fresh catfish",             price: 3900, emoji: "🐟" },
  { id: "banga",    cat: "Soups & Swallow", name: "Banga Soup & Starch",     desc: "Palm fruit soup, Delta style",           price: 4300, emoji: "🍲" },

  { id: "suya",     cat: "Grills & Suya",   name: "Beef Suya",               desc: "Spicy skewered beef, yaji",              price: 2500, emoji: "🥩" },
  { id: "chicken",  cat: "Grills & Suya",   name: "Grilled Chicken",         desc: "Peppered, charcoal-grilled",             price: 3000, emoji: "🍗" },
  { id: "asun",     cat: "Grills & Suya",   name: "Asun",                    desc: "Spicy peppered goat meat",               price: 3500, emoji: "🐐" },
  { id: "gizzard",  cat: "Grills & Suya",   name: "Peppered Gizzard",        desc: "Fried gizzard, pepper sauce",            price: 2800, emoji: "🍖" },

  { id: "moimoi",   cat: "Sides",           name: "Moi Moi",                 desc: "Steamed bean pudding",                   price: 800,  emoji: "🫘" },
  { id: "puffpuff", cat: "Sides",           name: "Puff Puff (6)",           desc: "Soft fried dough balls",                 price: 1000, emoji: "🍩" },
  { id: "dodo",     cat: "Sides",           name: "Dodo",                    desc: "Fried ripe plantain",                    price: 1200, emoji: "🍌" },
  { id: "friedyam", cat: "Sides",           name: "Fried Yam",               desc: "Golden yam, pepper dip",                 price: 1000, emoji: "🍟" },

  { id: "chapman",  cat: "Drinks",          name: "Chapman",                 desc: "Classic Nigerian cocktail",              price: 1500, emoji: "🍹" },
  { id: "zobo",     cat: "Drinks",          name: "Zobo",                    desc: "Chilled hibiscus drink",                 price: 1000, emoji: "🧃" },
  { id: "palmwine", cat: "Drinks",          name: "Palm Wine",               desc: "Fresh tapped, 50cl",                     price: 2000, emoji: "🥂" },
  { id: "water",    cat: "Drinks",          name: "Bottled Water",           desc: "Chilled, 75cl",                          price: 300,  emoji: "💧" },
];

const CATEGORIES = ["Rice & Mains", "Soups & Swallow", "Grills & Suya", "Sides", "Drinks"];
const DELIVERY_FEE = 1000;

const TRACK_STEPS = [
  { icon: CheckCircle2, label: "Order confirmed", note: "We've received your order" },
  { icon: ChefHat, label: "Preparing", note: "The kitchen is on it" },
  { icon: Bike, label: "Out for delivery", note: "Your rider is on the way" },
  { icon: PackageCheck, label: "Delivered", note: "Enjoy your meal!" },
];

export default function PepperAndPot() {
  const [dark, setDark] = useState(false);
  const [view, setView] = useState("menu"); // menu | checkout | tracking
  const [activeCat, setActiveCat] = useState(CATEGORIES[0]);
  const [cart, setCart] = useState<Record<string, number>>({}); // id -> qty
  const [cartOpen, setCartOpen] = useState(false);
  const [trackStep, setTrackStep] = useState(0);
  const t = dark ? THEMES.dark : THEMES.light;

  const itemsCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartLines = Object.entries(cart).flatMap(([id, qty]) => {
    const item = MENU.find((m) => m.id === id);
    return item && qty > 0 ? [{ ...item, qty }] : [];
  });
  const subtotal = cartLines.reduce((s, l) => s + l.price * l.qty, 0);
  const total = subtotal + (subtotal > 0 ? DELIVERY_FEE : 0);

  const add = (id: string) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const sub = (id: string) => setCart((c) => {
    const n = (c[id] || 0) - 1;
    const next = { ...c };
    if (n <= 0) delete next[id]; else next[id] = n;
    return next;
  });

  // auto-advance order tracking
  useEffect(() => {
    if (view !== "tracking") return;
    if (trackStep >= TRACK_STEPS.length - 1) return;
    const id = setTimeout(() => setTrackStep((s) => s + 1), 2600);
    return () => clearTimeout(id);
  }, [view, trackStep]);

  const placeOrder = () => {
    setCartOpen(false);
    setTrackStep(0);
    setView("tracking");
  };
  const startOver = () => {
    setCart({});
    setTrackStep(0);
    setView("menu");
    setActiveCat(CATEGORIES[0]);
  };

  const shown = useMemo(() => MENU.filter((m) => m.cat === activeCat), [activeCat]);

  return (
    <div
      style={{ background: t.bg, color: t.ink, fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", transition: "background .35s,color .35s" }}
      className="min-h-screen w-full relative"
    >
      <style>{`
        @keyframes pop { from{opacity:0;transform:translateY(10px) scale(.98);} to{opacity:1;transform:none;} }
        @keyframes slideIn { from{transform:translateX(100%);} to{transform:none;} }
        @keyframes ring { 0%{transform:scale(1);} 50%{transform:scale(1.18);} 100%{transform:scale(1);} }
        .pop{ animation:pop .4s cubic-bezier(.2,.7,.3,1) both; }
        .slidein{ animation:slideIn .32s cubic-bezier(.2,.7,.3,1) both; }
        .pp-scroll::-webkit-scrollbar{ height:6px;width:8px;}
        .pp-scroll::-webkit-scrollbar-thumb{ background:${t.border};border-radius:8px;}
        @media (prefers-reduced-motion: reduce){ .pop,.slidein{ animation:none;} }
      `}</style>

      {/* Header */}
      <header
        className="sticky top-0 z-20 flex items-center gap-3 px-5 sm:px-8 py-3.5"
        style={{ background: `${t.bg}E6`, backdropFilter: "blur(8px)", borderBottom: `1px solid ${t.border}`, transition: "background .35s,border-color .35s" }}
      >
        <button onClick={startOver} className="flex items-center gap-2.5">
          <div className="grid place-items-center rounded-xl" style={{ width: 38, height: 38, background: t.primary }}>
            <Flame size={20} color={dark ? "#14110D" : "#fff"} />
          </div>
          <div className="leading-tight text-left">
            <div style={{ fontWeight: 800, letterSpacing: "-0.02em", fontSize: 17 }}>Pepper &amp; Pot</div>
            <div style={{ fontSize: 11, color: t.muted }}>West African Kitchen · Abuja</div>
          </div>
        </button>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setDark((d) => !d)} aria-label="Toggle theme"
            className="relative rounded-full"
            style={{ width: 54, height: 28, background: dark ? t.primarySoft : t.surfaceAlt, border: `1px solid ${t.border}` }}
          >
            <span className="absolute grid place-items-center rounded-full" style={{ top: 2, left: dark ? 28 : 2, width: 22, height: 22, background: dark ? t.primary : t.surface, color: dark ? "#14110D" : t.accent, transition: "left .3s cubic-bezier(.2,.7,.3,1)", boxShadow: "0 1px 4px rgba(0,0,0,.2)" }}>
              {dark ? <Moon size={12} /> : <Sun size={12} />}
            </span>
          </button>

          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 rounded-xl px-3.5 py-2"
            style={{ background: t.primary, color: dark ? "#14110D" : "#fff", fontWeight: 600, fontSize: 14 }}
          >
            <ShoppingCart size={17} />
            <span className="hidden sm:inline">Cart</span>
            {itemsCount > 0 && (
              <span className="grid place-items-center rounded-full" style={{ minWidth: 20, height: 20, padding: "0 5px", background: t.accent, color: "#14110D", fontSize: 11, fontWeight: 800 }}>{itemsCount}</span>
            )}
          </button>
        </div>
      </header>

      {/* ---------------- MENU VIEW ---------------- */}
      {view === "menu" && (
        <>
          {/* Hero */}
          <section className="px-5 sm:px-8 pt-7 pb-5">
            <div className="rounded-3xl px-6 sm:px-9 py-8 sm:py-10 relative overflow-hidden" style={{ background: t.primary }}>
              <div style={{ position: "absolute", right: -30, top: -30, fontSize: 180, opacity: 0.12 }}>🍲</div>
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 mb-3" style={{ background: "rgba(255,255,255,.15)", color: dark ? "#14110D" : "#fff", fontSize: 12, fontWeight: 600 }}>
                <Clock size={13} /> 25–35 min delivery
              </span>
              <h1 style={{ color: dark ? "#14110D" : "#fff", fontSize: 30, lineHeight: 1.1, fontWeight: 800, letterSpacing: "-0.03em", maxWidth: 520 }}>
                Real Naija flavours, delivered hot to your door.
              </h1>
              <p style={{ color: dark ? "rgba(20,17,13,.8)" : "rgba(255,255,255,.85)", fontSize: 14.5, marginTop: 8, maxWidth: 460 }}>
                From smoky jollof to fresh catfish pepper soup, pick your plate and we&apos;ll handle the rest.
              </p>
            </div>
          </section>

          {/* Category tabs */}
          <div className="px-5 sm:px-8 sticky z-10" style={{ top: 65, background: t.bg, paddingTop: 4, paddingBottom: 8 }}>
            <div className="flex gap-2 overflow-x-auto pp-scroll pb-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c} onClick={() => setActiveCat(c)}
                  className="shrink-0 rounded-full px-4 py-2"
                  style={{ fontSize: 13.5, fontWeight: 600, whiteSpace: "nowrap", color: activeCat === c ? (dark ? "#14110D" : "#fff") : t.muted, background: activeCat === c ? t.primary : t.surface, border: `1px solid ${activeCat === c ? t.primary : t.border}`, transition: "all .2s" }}
                >{c}</button>
              ))}
            </div>
          </div>

          {/* Menu grid */}
          <section className="px-5 sm:px-8 pt-2 pb-32 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
            {shown.map((m, i) => {
              const qty = cart[m.id] || 0;
              return (
                <div key={m.id} className="pop rounded-2xl p-4 flex gap-4 items-center" style={{ background: t.surface, border: `1px solid ${t.border}`, animationDelay: `${i * 40}ms`, transition: "background .35s,border-color .35s" }}>
                  <div className="rounded-xl shrink-0 grid place-items-center" style={{ width: 64, height: 64, background: t.surfaceAlt, fontSize: 30 }}>{m.emoji}</div>
                  <div className="min-w-0 flex-1">
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{m.name}</div>
                    <div style={{ fontSize: 12.5, color: t.muted, marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.desc}</div>
                    <div className="flex items-center justify-between mt-2.5">
                      <span style={{ fontWeight: 700, fontSize: 15, color: t.primary }}>{naira(m.price)}</span>
                      {qty === 0 ? (
                        <button onClick={() => add(m.id)} className="flex items-center gap-1 rounded-lg px-3 py-1.5" style={{ background: t.primarySoft, color: t.primary, fontWeight: 600, fontSize: 13 }}>
                          <Plus size={15} /> Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-2.5 rounded-lg px-1.5 py-1" style={{ background: t.primarySoft }}>
                          <button onClick={() => sub(m.id)} style={{ color: t.primary }}><Minus size={16} /></button>
                          <span style={{ fontWeight: 700, fontSize: 14, minWidth: 14, textAlign: "center", color: t.primary }}>{qty}</span>
                          <button onClick={() => add(m.id)} style={{ color: t.primary }}><Plus size={16} /></button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        </>
      )}

      {/* ---------------- CHECKOUT VIEW ---------------- */}
      {view === "checkout" && (
        <section className="px-5 sm:px-8 py-7 max-w-2xl mx-auto pop">
          <button onClick={() => setView("menu")} className="flex items-center gap-1.5 mb-5" style={{ color: t.muted, fontSize: 13.5, fontWeight: 600 }}>
            <ArrowLeft size={16} /> Back to menu
          </button>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 4 }}>Checkout</h1>
          <p style={{ color: t.muted, fontSize: 13.5, marginBottom: 20 }}>Almost there, where are we sending this?</p>

          <div className="rounded-2xl p-5 mb-5" style={{ background: t.surface, border: `1px solid ${t.border}` }}>
            <Field icon={User} label="Full name" placeholder="e.g. Amara Okeke" t={t} />
            <Field icon={Phone} label="Phone number" placeholder="080 1234 5678" t={t} />
            <Field icon={MapPin} label="Delivery address" placeholder="Street, area, Abuja" t={t} last />
          </div>

          <div className="rounded-2xl p-5 mb-5" style={{ background: t.surface, border: `1px solid ${t.border}` }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Payment method</div>
            {["Card", "Bank transfer", "Cash on delivery"].map((p, i) => (
              <label key={p} className="flex items-center gap-3 py-2.5 cursor-pointer" style={{ borderTop: i ? `1px solid ${t.border}` : "none" }}>
                <input type="radio" name="pay" defaultChecked={i === 0} style={{ accentColor: t.primary, width: 16, height: 16 }} />
                <span style={{ fontSize: 14 }}>{p}</span>
              </label>
            ))}
          </div>

          <div className="rounded-2xl p-5" style={{ background: t.surfaceAlt, border: `1px solid ${t.border}` }}>
            <Row label="Subtotal" value={naira(subtotal)} t={t} />
            <Row label="Delivery" value={naira(subtotal > 0 ? DELIVERY_FEE : 0)} t={t} />
            <div style={{ borderTop: `1px solid ${t.border}`, marginTop: 8, paddingTop: 10 }} className="flex items-center justify-between">
              <span style={{ fontWeight: 700 }}>Total</span>
              <span style={{ fontWeight: 800, fontSize: 18, color: t.primary }}>{naira(total)}</span>
            </div>
          </div>

          <button onClick={placeOrder} disabled={subtotal === 0} className="w-full rounded-xl py-3.5 mt-5" style={{ background: subtotal === 0 ? t.border : t.primary, color: subtotal === 0 ? t.muted : (dark ? "#14110D" : "#fff"), fontWeight: 700, fontSize: 15, cursor: subtotal === 0 ? "not-allowed" : "pointer" }}>
            Place order · {naira(total)}
          </button>
        </section>
      )}

      {/* ---------------- TRACKING VIEW ---------------- */}
      {view === "tracking" && (
        <section className="px-5 sm:px-8 py-10 max-w-xl mx-auto pop text-center">
          <div className="grid place-items-center rounded-full mx-auto mb-5" style={{ width: 76, height: 76, background: t.primarySoft, animation: trackStep < 3 ? "ring 1.6s ease-in-out infinite" : "none" }}>
            {React.createElement(TRACK_STEPS[trackStep].icon, { size: 36, color: t.primary })}
          </div>
          <h1 style={{ fontSize: 23, fontWeight: 800, letterSpacing: "-0.02em" }}>{TRACK_STEPS[trackStep].label}</h1>
          <p style={{ color: t.muted, fontSize: 14, marginTop: 4 }}>{TRACK_STEPS[trackStep].note}</p>
          <p style={{ color: t.accent, fontSize: 13, fontWeight: 600, marginTop: 6 }}>
            {trackStep < 3 ? "Estimated arrival · 25–35 min" : "Order complete"}
          </p>

          {/* progress bar */}
          <div className="rounded-full mt-8 mb-7" style={{ height: 6, background: t.surfaceAlt, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${(trackStep / (TRACK_STEPS.length - 1)) * 100}%`, background: t.primary, borderRadius: 999, transition: "width .6s cubic-bezier(.2,.7,.3,1)" }} />
          </div>

          {/* steps */}
          <div className="flex flex-col gap-3 text-left">
            {TRACK_STEPS.map((s, i) => {
              const done = i <= trackStep;
              return (
                <div key={s.label} className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: done ? t.primarySoft : t.surface, border: `1px solid ${done ? "transparent" : t.border}`, opacity: done ? 1 : 0.6, transition: "all .4s" }}>
                  {React.createElement(s.icon, { size: 19, color: done ? t.primary : t.muted })}
                  <span style={{ fontWeight: 600, fontSize: 14, color: done ? t.ink : t.muted }}>{s.label}</span>
                  {i === trackStep && trackStep < 3 && <span className="ml-auto" style={{ fontSize: 12, color: t.primary, fontWeight: 600 }}>In progress</span>}
                  {done && i < trackStep && <CheckCircle2 size={16} color={t.primary} className="ml-auto" />}
                </div>
              );
            })}
          </div>

          <button onClick={startOver} className="w-full rounded-xl py-3.5 mt-7" style={{ background: t.surface, border: `1px solid ${t.border}`, color: t.ink, fontWeight: 700, fontSize: 14.5 }}>
            Order again
          </button>
        </section>
      )}

      {/* ---------------- CART DRAWER ---------------- */}
      {cartOpen && (
        <div className="fixed inset-0 z-30 flex justify-end" style={{ background: t.overlay }} onClick={() => setCartOpen(false)}>
          <div className="slidein h-full w-full sm:w-[420px] flex flex-col" style={{ background: t.surface, borderLeft: `1px solid ${t.border}` }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${t.border}` }}>
              <h2 style={{ fontWeight: 800, fontSize: 18 }}>Your order</h2>
              <button onClick={() => setCartOpen(false)} style={{ color: t.muted }}><X size={22} /></button>
            </div>

            <div className="flex-1 overflow-y-auto pp-scroll px-5 py-4">
              {cartLines.length === 0 ? (
                <div className="h-full grid place-items-center text-center px-6" style={{ minHeight: 300 }}>
                  <div>
                    <div style={{ fontSize: 48 }}>🍽️</div>
                    <p style={{ fontWeight: 700, marginTop: 8 }}>Your cart is empty</p>
                    <p style={{ color: t.muted, fontSize: 13.5, marginTop: 2 }}>Add a few plates to get started.</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {cartLines.map((l) => (
                    <div key={l.id} className="flex items-center gap-3">
                      <div className="rounded-xl shrink-0 grid place-items-center" style={{ width: 48, height: 48, background: t.surfaceAlt, fontSize: 22 }}>{l.emoji}</div>
                      <div className="flex-1 min-w-0">
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{l.name}</div>
                        <div style={{ fontSize: 13, color: t.primary, fontWeight: 600 }}>{naira(l.price * l.qty)}</div>
                      </div>
                      <div className="flex items-center gap-2 rounded-lg px-1.5 py-1" style={{ background: t.surfaceAlt }}>
                        <button onClick={() => sub(l.id)} style={{ color: t.ink }}><Minus size={15} /></button>
                        <span style={{ fontWeight: 700, fontSize: 13.5, minWidth: 14, textAlign: "center" }}>{l.qty}</span>
                        <button onClick={() => add(l.id)} style={{ color: t.ink }}><Plus size={15} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cartLines.length > 0 && (
              <div className="px-5 py-4" style={{ borderTop: `1px solid ${t.border}` }}>
                <Row label="Subtotal" value={naira(subtotal)} t={t} />
                <Row label="Delivery" value={naira(DELIVERY_FEE)} t={t} />
                <div className="flex items-center justify-between mt-1 mb-3">
                  <span style={{ fontWeight: 700 }}>Total</span>
                  <span style={{ fontWeight: 800, fontSize: 17, color: t.primary }}>{naira(total)}</span>
                </div>
                <button onClick={() => { setCartOpen(false); setView("checkout"); }} className="w-full rounded-xl py-3" style={{ background: t.primary, color: dark ? "#14110D" : "#fff", fontWeight: 700, fontSize: 14.5 }}>
                  Go to checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ icon: Icon, label, placeholder, t, last }: { icon: React.ElementType; label: string; placeholder: string; t: Theme; last?: boolean }) {
  return (
    <div style={{ marginBottom: last ? 0 : 14 }}>
      <label style={{ fontSize: 12.5, fontWeight: 600, color: t.muted, display: "block", marginBottom: 5 }}>{label}</label>
      <div className="flex items-center gap-2.5 rounded-xl px-3 py-2.5" style={{ background: t.surfaceAlt, border: `1px solid ${t.border}` }}>
        <Icon size={16} style={{ color: t.muted }} />
        <input placeholder={placeholder} className="bg-transparent outline-none flex-1" style={{ fontSize: 14, color: t.ink }} />
      </div>
    </div>
  );
}

function Row({ label, value, t }: { label: string; value: string; t: Theme }) {
  return (
    <div className="flex items-center justify-between py-1" style={{ fontSize: 13.5 }}>
      <span style={{ color: t.muted }}>{label}</span>
      <span style={{ fontWeight: 600 }}>{value}</span>
    </div>
  );
}