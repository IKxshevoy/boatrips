"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import emailjs from "@emailjs/browser";
import {
  vessels,
  durations,
  times,
  destinations,
  extras,
  occasions,
  MAX_CAPACITY,
  type OtherRow,
  type VesselId,
  type Duration,
  type TimeOfDay,
  type Destination,
  type Extra,
  type Occasion,
} from "@/data/customTour";
import DestinationIcon from "./DestinationIcon";
import s from "./page.module.scss";

const EMOJI: Record<string, string> = {
  // extras
  snorkel: "🤿",
  paddle: "🏄",
  swim: "🏊",
  fishing: "🎣",
  drinks: "🥂",
  food: "🍤",
  photo: "📸",
  decor: "🎈",
  music: "🎶",
  guide: "🗣️",
  // occasions
  family: "👨‍👩‍👧",
  romance: "❤️",
  proposal: "💍",
  birthday: "🎂",
  friends: "🍻",
  corporate: "💼",
  shoot: "🎬",
  // times
  sunrise: "🌅",
  morning: "☀️",
  afternoon: "🌤️",
  sunset: "🌇",
  night: "🌙",
};

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toggle = <T,>(list: T[], v: T) =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

type Status = "idle" | "sending" | "sent" | "error";

const NO_OTHER: Record<OtherRow, string | null> = {
  duration: null,
  time: null,
  where: null,
  onboard: null,
  occasion: null,
};

/** submissions faster than this are almost certainly bots */
const MIN_FILL_MS = 4000;

const Builder = () => {
  const t = useTranslations("custom_tour");
  const locale = useLocale();

  const [guests, setGuests] = useState(2);
  const [vessel, setVessel] = useState<VesselId | null>(null);
  const [duration, setDuration] = useState<Duration | null>(null);
  const [time, setTime] = useState<TimeOfDay | null>(null);
  const [where, setWhere] = useState<Destination[]>([]);
  const [onboard, setOnboard] = useState<Extra[]>([]);
  const [occasion, setOccasion] = useState<Occasion | null>(null);
  const [wish, setWish] = useState("");
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<Status>("idle");
  /** "Other…" free text per option row; null = chip not selected */
  const [other, setOther] = useState(NO_OTHER);
  /** honeypot: invisible to people, bots tend to fill every field */
  const [trap, setTrap] = useState("");
  const startedAt = useRef(Date.now());

  const otherOn = (row: OtherRow) => other[row] !== null;
  const otherText = (row: OtherRow) => other[row]?.trim() ?? "";
  const toggleOther = (row: OtherRow, clearPreset?: () => void) => {
    const turningOn = other[row] === null;
    setOther((o) => ({ ...o, [row]: turningOn ? "" : null }));
    if (turningOn) clearPreset?.();
  };
  /** single-choice rows: picking a preset switches "Other" off */
  const pickSingle = <T,>(row: OtherRow, current: T | null, value: T, set: (v: T | null) => void) => {
    set(current === value ? null : value);
    setOther((o) => ({ ...o, [row]: null }));
  };
  /** preset labels + the client's own text, for summary & ticket */
  const withOther = (row: OtherRow, labels: string[]) => {
    const extra = otherText(row);
    const all = extra ? [...labels, `${t("other_label")}: ${extra}`] : labels;
    return all.length ? all.join(", ") : null;
  };

  const selected = vessels.find((v) => v.id === vessel) ?? null;
  const maxGuests = selected?.capacity ?? MAX_CAPACITY;

  const setGuestsSafe = (n: number) =>
    setGuests(Math.max(1, Math.min(maxGuests, Math.round(n) || 1)));

  const pickVessel = (id: VesselId) => {
    const v = vessels.find((x) => x.id === id)!;
    if (guests > v.capacity) return; // card is disabled anyway
    setVessel(id);
  };

  const steps = [
    !!vessel,
    !!duration || !!time || !!otherText("duration") || !!otherText("time"),
    where.length > 0 || !!otherText("where"),
    onboard.length > 0 || !!otherText("onboard"),
    !!occasion || !!otherText("occasion"),
    wish.trim().length > 0,
    !!name && emailRe.test(email),
  ];
  const progress = Math.round((steps.filter(Boolean).length / steps.length) * 100);

  /* ---------- summary text for the email ---------- */
  const summary = useMemo(() => {
    const line = (label: string, value: string | null | undefined) =>
      value ? `${label}: ${value}` : null;
    return [
      `${t("summary.request_title")} (${locale.toUpperCase()})`,
      "",
      line(t("summary.vessel"), selected ? t(`vessels.${selected.id}.name`) : t("summary.any")),
      line(t("summary.guests"), String(guests)),
      line(t("summary.date"), date),
      line(t("summary.duration"), withOther("duration", duration ? [t(`durations.${duration}`)] : [])),
      line(t("summary.time"), withOther("time", time ? [t(`times.${time}`)] : [])),
      line(t("summary.where"), withOther("where", where.map((w) => t(`destinations.${w}.name`)))),
      line(t("summary.onboard"), withOther("onboard", onboard.map((x) => t(`extras.${x}`)))),
      line(t("summary.occasion"), withOther("occasion", occasion ? [t(`occasions.${occasion}`)] : [])),
      wish.trim() ? `\n${t("summary.wish")}:\n${wish.trim()}` : null,
      "",
      line(t("form.name"), name),
      line(t("form.email"), email),
      line(t("form.phone"), phone),
    ]
      .filter((l) => l !== null)
      .join("\n");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, locale, selected, guests, date, duration, time, where, onboard, occasion, wish, name, email, phone, other]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, boolean> = {};
    if (!name.trim()) errs.name = true;
    if (!emailRe.test(email)) errs.email = true;
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(errs.name ? "ct-name" : "ct-email")?.focus();
      return;
    }

    // bot trap: pretend it worked, send nothing
    if (trap || Date.now() - startedAt.current < MIN_FILL_MS) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    try {
      // same EmailJS template as the contact form (name / lastName / email / message)
      await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
        {
          name: name.trim(),
          lastName: `— ${t("summary.request_title")}`,
          email: email.trim(),
          message: summary,
        },
        { publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY! },
      );
      setStatus("sent");
    } catch (err) {
      console.error("Custom tour request failed:", err);
      setStatus("error");
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className={s.builder}>
      <form className={s.steps} onSubmit={submit} noValidate>
        {/* ---------- 01 crew & vessel ---------- */}
        <fieldset className={s.step} data-done={steps[0] || undefined}>
          <StepHead n={1} title={t("steps.vessel.title")} hint={t("steps.vessel.hint")} />

          <div className={s.guests}>
            <span id="ct-guests-label">{t("steps.vessel.guests")}</span>
            <div className={s.counter} role="group" aria-labelledby="ct-guests-label">
              <button
                type="button"
                onClick={() => setGuestsSafe(guests - 1)}
                disabled={guests <= 1}
                aria-label="−1"
              >
                −
              </button>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={maxGuests}
                value={guests}
                onChange={(e) => setGuestsSafe(Number(e.target.value))}
                aria-labelledby="ct-guests-label"
              />
              <button
                type="button"
                onClick={() => setGuestsSafe(guests + 1)}
                disabled={guests >= maxGuests}
                aria-label="+1"
              >
                +
              </button>
            </div>
            {selected && guests >= selected.capacity && (
              <p className={s.capNote}>
                {t("steps.vessel.full", { max: selected.capacity })}
              </p>
            )}
          </div>

          <ul className={s.vessels}>
            {vessels.map((v) => {
              const tooSmall = guests > v.capacity;
              const active = vessel === v.id;
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    className={s.vessel}
                    aria-pressed={active}
                    disabled={tooSmall}
                    onClick={() => (active ? setVessel(null) : pickVessel(v.id))}
                  >
                    <span className={s.vesselImg}>
                      <Image
                        src={v.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 260px, (min-width: 480px) 45vw, 90vw"
                        quality={60}
                      />
                      <span className={s.capacity}>
                        <SeatIcon />
                        {t("capacity", { max: v.capacity })}
                      </span>
                      {active && <span className={s.check} aria-hidden="true">✓</span>}
                    </span>
                    <span className={s.vesselBody}>
                      <strong>{t(`vessels.${v.id}.name`)}</strong>
                      <span>{t(`vessels.${v.id}.desc`)}</span>
                      <span className={s.tags}>
                        {v.tags.map((tag) => (
                          <em key={tag}>{t(`vessels.${v.id}.tags.${tag}`)}</em>
                        ))}
                      </span>
                      {tooSmall && (
                        <span className={s.tooSmall}>
                          {t("steps.vessel.too_small", { max: v.capacity })}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className={s.fleetNote}>{t("steps.vessel.not_sure")}</p>
        </fieldset>

        {/* ---------- 02 duration & time ---------- */}
        <fieldset className={s.step} data-done={steps[1] || undefined}>
          <StepHead n={2} title={t("steps.when.title")} hint={t("steps.when.hint")} />
          <div className={s.whenGrid}>
            <label className={s.field}>
              <span>{t("form.date")}</span>
              <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
          </div>
          <p className={s.subLabel}>{t("steps.when.duration")}</p>
          <div className={s.chips}>
            {durations.map((d) => (
              <Chip key={d} active={duration === d} onClick={() => pickSingle("duration", duration, d, setDuration)}>
                {t(`durations.${d}`)}
                {d === "expedition" && <b className={s.badge}>{t("badge_epic")}</b>}
              </Chip>
            ))}
            <OtherChip label={t("other")} active={otherOn("duration")} onClick={() => toggleOther("duration", () => setDuration(null))} />
          </div>
          <OtherField row="duration" value={other.duration} onChange={setOther} placeholder={t("other_placeholder")} />
          <p className={s.subLabel}>{t("steps.when.time")}</p>
          <div className={s.chips}>
            {times.map((x) => (
              <Chip key={x} active={time === x} onClick={() => pickSingle("time", time, x, setTime)}>
                <i aria-hidden="true">{EMOJI[x]}</i>
                {t(`times.${x}`)}
              </Chip>
            ))}
            <OtherChip label={t("other")} active={otherOn("time")} onClick={() => toggleOther("time", () => setTime(null))} />
          </div>
          <OtherField row="time" value={other.time} onChange={setOther} placeholder={t("other_placeholder")} />
        </fieldset>

        {/* ---------- 03 destinations ---------- */}
        <fieldset className={s.step} data-done={steps[2] || undefined}>
          <StepHead n={3} title={t("steps.where.title")} hint={t("steps.where.hint")} />
          <div className={s.tiles}>
            {destinations.map((d) => (
              <button
                key={d}
                type="button"
                className={s.tile}
                aria-pressed={where.includes(d)}
                onClick={() => setWhere(toggle(where, d))}
              >
                <i aria-hidden="true">
                  <DestinationIcon id={d} />
                </i>
                <strong>{t(`destinations.${d}.name`)}</strong>
                <span>{t(`destinations.${d}.desc`)}</span>
              </button>
            ))}
            <button
              type="button"
              className={`${s.tile} ${s.otherTile}`}
              aria-pressed={otherOn("where")}
              onClick={() => toggleOther("where")}
            >
              <i aria-hidden="true">
                <PencilIcon />
              </i>
              <strong>{t("other")}</strong>
              <span>{t("other_where")}</span>
            </button>
          </div>
          <OtherField row="where" value={other.where} onChange={setOther} placeholder={t("other_where_placeholder")} />
        </fieldset>

        {/* ---------- 04 on board ---------- */}
        <fieldset className={s.step} data-done={steps[3] || undefined}>
          <StepHead n={4} title={t("steps.onboard.title")} hint={t("steps.onboard.hint")} />
          <div className={s.chips}>
            {extras.map((x) => (
              <Chip key={x} active={onboard.includes(x)} onClick={() => setOnboard(toggle(onboard, x))}>
                <i aria-hidden="true">{EMOJI[x]}</i>
                {t(`extras.${x}`)}
              </Chip>
            ))}
            <OtherChip label={t("other")} active={otherOn("onboard")} onClick={() => toggleOther("onboard")} />
          </div>
          <OtherField row="onboard" value={other.onboard} onChange={setOther} placeholder={t("other_placeholder")} />
        </fieldset>

        {/* ---------- 05 occasion ---------- */}
        <fieldset className={s.step} data-done={steps[4] || undefined}>
          <StepHead n={5} title={t("steps.occasion.title")} hint={t("steps.occasion.hint")} />
          <div className={s.chips}>
            {occasions.map((o) => (
              <Chip key={o} active={occasion === o} onClick={() => pickSingle("occasion", occasion, o, setOccasion)}>
                <i aria-hidden="true">{EMOJI[o]}</i>
                {t(`occasions.${o}`)}
              </Chip>
            ))}
            <OtherChip label={t("other")} active={otherOn("occasion")} onClick={() => toggleOther("occasion", () => setOccasion(null))} />
          </div>
          <OtherField row="occasion" value={other.occasion} onChange={setOther} placeholder={t("other_placeholder")} />
        </fieldset>

        {/* ---------- 06 the wild wish ---------- */}
        <fieldset className={`${s.step} ${s.wishStep}`} data-done={steps[5] || undefined}>
          <StepHead n={6} title={t("steps.wish.title")} hint={t("steps.wish.hint")} light />
          <textarea
            className={s.wish}
            rows={5}
            maxLength={2000}
            value={wish}
            onChange={(e) => setWish(e.target.value)}
            placeholder={t("steps.wish.placeholder")}
            aria-label={t("steps.wish.title")}
          />
          <p className={s.wishPromise}>✦ {t("steps.wish.promise")}</p>
        </fieldset>

        {/* ---------- 07 contacts ---------- */}
        <fieldset className={s.step} data-done={steps[6] || undefined}>
          <StepHead n={7} title={t("steps.contact.title")} hint={t("steps.contact.hint")} />
          {status === "sent" ? (
            <div className={s.sent} role="status">
              <span aria-hidden="true">⚓</span>
              <strong>{t("form.sent_title")}</strong>
              <p>{t("form.sent_text")}</p>
            </div>
          ) : (
            <>
              <div className={s.contactGrid}>
                <label className={s.field} data-error={errors.name || undefined}>
                  <span>{t("form.name")} *</span>
                  <input id="ct-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                  {errors.name && <small>{t("form.name_error")}</small>}
                </label>
                <label className={s.field} data-error={errors.email || undefined}>
                  <span>{t("form.email")} *</span>
                  <input
                    id="ct-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                  {errors.email && <small>{t("form.email_error")}</small>}
                </label>
                {/* honeypot — hidden from people and screen readers */}
                <div className={s.trap} aria-hidden="true">
                  <label>
                    Company
                    <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
                  </label>
                </div>
                <label className={`${s.field} ${s.full}`}>
                  <span>{t("form.phone")}</span>
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                </label>
              </div>
              <div className={s.sendRow}>
                <button type="submit" className={s.submit} disabled={status === "sending"}>
                  {status === "sending" ? t("form.sending") : t("form.send")}
                  <span aria-hidden="true">→</span>
                </button>
              </div>
              {status === "error" && (
                <p className={s.sendError} role="alert">
                  {t("form.error")}
                </p>
              )}
            </>
          )}
        </fieldset>
      </form>

      {/* ---------- live voyage card ---------- */}
      <aside className={s.ticketWrap} aria-label={t("summary.title")}>
        <div className={s.ticket}>
          <div className={s.ticketTop}>
            {selected ? (
              <Image key={selected.id} src={selected.image} alt="" fill sizes="360px" quality={60} />
            ) : (
              <div className={s.ticketBlank} aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z" />
                </svg>
              </div>
            )}
            <div className={s.ticketTitle}>
              <small>{t("summary.title")}</small>
              <strong>{selected ? t(`vessels.${selected.id}.name`) : t("summary.choose_vessel")}</strong>
            </div>
          </div>

          <div className={s.ticketBody}>
            <div
              className={s.progress}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label={`${progress}%`}
            >
              <span style={{ width: `${progress}%` }} />
            </div>

            <div className={s.seats}>
              <div className={s.seatsHead}>
                <span>{t("summary.seats")}</span>
                <b>
                  {guests} / {selected ? selected.capacity : "—"}
                </b>
              </div>
              {selected && (
                <div className={s.seatGrid} aria-hidden="true">
                  {Array.from({ length: selected.capacity }, (_, i) => (
                    <i key={i} data-on={i < guests || undefined} />
                  ))}
                </div>
              )}
            </div>

            <dl className={s.ticketList}>
              <Row label={t("summary.date")} value={date || null} />
              <Row
                label={t("summary.duration")}
                value={
                  [withOther("duration", duration ? [t(`durations.${duration}`)] : []), withOther("time", time ? [t(`times.${time}`)] : [])]
                    .filter(Boolean)
                    .join(" · ") || null
                }
              />
              <Row
                label={t("summary.where")}
                value={withOther("where", where.map((w) => t(`destinations.${w}.name`)))}
              />
              <Row
                label={t("summary.onboard")}
                value={withOther("onboard", onboard.map((x) => `${EMOJI[x]} ${t(`extras.${x}`)}`))}
              />
              <Row
                label={t("summary.occasion")}
                value={withOther("occasion", occasion ? [`${EMOJI[occasion]} ${t(`occasions.${occasion}`)}`] : [])}
              />
            </dl>

            {wish.trim() && <p className={s.ticketWish}>“{wish.trim().slice(0, 140)}{wish.trim().length > 140 ? "…" : ""}”</p>}

            <div className={s.ticketPrice}>
              <span>{t("summary.price")}</span>
              <strong>{t("summary.on_request")}</strong>
            </div>
          </div>
          <div className={s.ticketStub} aria-hidden="true">
            <span>LAGOS</span>
            <svg viewBox="0 0 60 12">
              <path d="M0 6 q 7.5 -6 15 0 t 15 0 t 15 0 t 15 0" />
            </svg>
            <span>ATLANTIC</span>
          </div>
        </div>
      </aside>
    </div>
  );
};

/* ---------- small pieces ---------- */
const StepHead = ({ n, title, hint, light }: { n: number; title: string; hint: string; light?: boolean }) => (
  <legend className={`${s.stepHead} ${light ? s.light : ""}`}>
    <span className={s.stepNum}>{String(n).padStart(2, "0")}</span>
    <span>
      <strong>{title}</strong>
      <small>{hint}</small>
    </span>
  </legend>
);

const Chip = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button type="button" className={s.chip} aria-pressed={active} onClick={onClick}>
    {children}
  </button>
);

const Row = ({ label, value }: { label: string; value: string | null }) => (
  <div data-empty={!value || undefined}>
    <dt>{label}</dt>
    <dd>{value ?? "—"}</dd>
  </div>
);

const SeatIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" />
  </svg>
);

const PencilIcon = () => (
  <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" />
    <path d="m13.5 6.5 4 4M14 20h6" />
  </svg>
);

/** "Other…" chip that reveals a free-text field for the client's own idea */
const OtherChip = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
  <button type="button" className={`${s.chip} ${s.otherChip}`} aria-pressed={active} onClick={onClick}>
    <i aria-hidden="true">✎</i>
    {label}
  </button>
);

const OtherField = ({
  row,
  value,
  onChange,
  placeholder,
}: {
  row: OtherRow;
  value: string | null;
  onChange: React.Dispatch<React.SetStateAction<Record<OtherRow, string | null>>>;
  placeholder: string;
}) =>
  value === null ? null : (
    <input
      className={s.otherInput}
      autoFocus
      maxLength={300}
      value={value}
      placeholder={placeholder}
      aria-label={placeholder}
      onChange={(e) => onChange((o) => ({ ...o, [row]: e.target.value }))}
    />
  );

export default Builder;
