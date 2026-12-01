import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { PhoneFrame } from "../../ui/PhoneFrame/PhoneFrame";
import { flowSteps } from "../../../data/content";
import "./FlowCarousel.css";

const variants = {
  enter: (dir) => ({ x: dir > 0 ? 80 : -80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -80 : 80, opacity: 0 }),
};

const SWIPE_THRESHOLD = 50;
const AUTOPLAY_MS = 3800;

/**
 * Carrossel do fluxo real de agendamento — screenshots mobile de um cliente SlotMe.
 *
 * Troca sozinho, mas a pessoa manda: o autoplay para ao passar o mouse, ao focar um controle
 * e para de vez quando ela interage (seta, ponto, arrasto) ou aperta o botão de pausa.
 * Com `prefers-reduced-motion` ele não troca sozinho.
 */
export function FlowCarousel() {
  const [[index, direction], setState] = useState([0, 0]);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const reducedMotion = useReducedMotion();

  const autoplayAllowed = !reducedMotion && !stopped;
  const playing = autoplayAllowed && !hovering && !focused;

  const paginate = useCallback(
    (dir) => setState(([i]) => [(i + dir + flowSteps.length) % flowSteps.length, dir]),
    []
  );

  // Ações da pessoa: trocam o passo e encerram o autoplay.
  const goBy = (dir) => { setStopped(true); paginate(dir); };
  const goTo = (i) => { setStopped(true); setState(([cur]) => [i, i > cur ? 1 : -1]); };

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => paginate(1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [playing, paginate]);

  // Os passos 2..n só seriam baixados na hora da troca (moldura vazia no meio do slide).
  // Aquece o cache quando o navegador está ocioso, sem competir com o carregamento da página.
  useEffect(() => {
    const warm = () => flowSteps.slice(1).forEach((s) => { const img = new Image(); img.src = s.image; });
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(warm);
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(warm, 1500);
    return () => clearTimeout(id);
  }, []);

  const current = flowSteps[index];

  return (
    <div
      className="flow-carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label="Passo a passo do agendamento"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
    >
      <div className="flow-carousel__stage">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={index}
            custom={direction}
            variants={variants}
            initial="enter" animate="center" exit="exit"
            transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={(e, { offset, velocity }) => {
              const power = offset.x + velocity.x * 0.3;
              if (power < -SWIPE_THRESHOLD) goBy(1);
              else if (power > SWIPE_THRESHOLD) goBy(-1);
            }}
          >
            <PhoneFrame
              src={current.image}
              alt={`Passo ${index + 1} do agendamento: ${current.step}`}
              priority={index === 0}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flow-carousel__controls">
        <button className="flow-carousel__nav" aria-label="Passo anterior" onClick={() => goBy(-1)}>
          <ChevronLeft size={20} />
        </button>
        <div className="flow-carousel__dots" role="group" aria-label="Escolher passo">
          {flowSteps.map((s, i) => (
            <button
              key={s.step}
              className={`flow-carousel__dot ${i === index ? "is-active" : ""}`}
              aria-label={`Ir para o passo ${i + 1}`}
              aria-current={i === index ? "step" : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <button className="flow-carousel__nav" aria-label="Próximo passo" onClick={() => goBy(1)}>
          <ChevronRight size={20} />
        </button>
        {!reducedMotion && (
          <button
            className="flow-carousel__nav"
            aria-label={stopped ? "Retomar troca automática dos passos" : "Pausar troca automática dos passos"}
            aria-pressed={stopped}
            onClick={() => setStopped((v) => !v)}
          >
            {stopped ? <Play size={18} /> : <Pause size={18} />}
          </button>
        )}
      </div>

      <div className="flow-carousel__caption" aria-live={playing ? "off" : "polite"}>
        <span className="flow-carousel__step">{current.step}</span>
        <p className="flow-carousel__text">{current.caption}</p>
      </div>
    </div>
  );
}
