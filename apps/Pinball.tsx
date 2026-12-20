import { useEffect, useRef, useState } from 'react';

type Segment = { x1: number; y1: number; x2: number; y2: number };

const RAMPS: Segment[] = [
  { x1: 36, y1: 300, x2: 128, y2: 214 },
  { x1: 232, y1: 214, x2: 292, y2: 292 },
];

const SLINGS: Segment[] = [
  { x1: 48, y1: 430, x2: 108, y2: 478 },
  { x1: 252, y1: 478, x2: 292, y2: 430 },
];

function hitSegment(
  ball: { x: number; y: number; vx: number; vy: number },
  segment: Segment,
  radius: number,
  bounce: number,
) {
  const dx = segment.x2 - segment.x1;
  const dy = segment.y2 - segment.y1;
  const len2 = dx * dx + dy * dy;
  let t = ((ball.x - segment.x1) * dx + (ball.y - segment.y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const px = segment.x1 + t * dx;
  const py = segment.y1 + t * dy;
  const dist = Math.hypot(ball.x - px, ball.y - py) || 0.001;
  if (dist >= radius + 3) return false;
  const nx = (ball.x - px) / dist;
  const ny = (ball.y - py) / dist;
  const dot = ball.vx * nx + ball.vy * ny;
  if (dot < 0) {
    ball.vx = (ball.vx - 2 * dot * nx) * bounce;
    ball.vy = (ball.vy - 2 * dot * ny) * bounce;
  }
  ball.x = px + nx * (radius + 3);
  ball.y = py + ny * (radius + 3);
  return true;
}

export function Pinball() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [balls, setBalls] = useState(3);
  const keys = useRef({ left: false, right: false, launch: false });
  const scoreRef = useRef(0);
  const ballsRef = useRef(3);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const ball = { x: 328, y: 500, vx: 0, vy: 0, live: false };
    let leftAngle = 0.5;
    let rightAngle = Math.PI - 0.5;
    let frame = 0;
    let cooldown = 0;
    const bumpers = [
      { x: 118, y: 148, r: 18 },
      { x: 188, y: 112, r: 18 },
      { x: 246, y: 168, r: 16 },
    ];

    const addScore = (points: number) => {
      scoreRef.current += points;
      setScore(scoreRef.current);
    };

    const launch = () => {
      if (ball.live || ballsRef.current <= 0) return;
      ball.live = true;
      ball.x = 328;
      ball.y = 500;
      ball.vx = -0.4;
      ball.vy = -12.5;
    };

    const loseBall = () => {
      ball.live = false;
      ball.x = 328;
      ball.y = 500;
      ball.vx = 0;
      ball.vy = 0;
      ballsRef.current -= 1;
      setBalls(ballsRef.current);
    };

    const step = () => {
      leftAngle += ((keys.current.left ? -0.7 : 0.55) - leftAngle) * 0.35;
      rightAngle += ((keys.current.right ? Math.PI + 0.7 : Math.PI - 0.55) - rightAngle) * 0.35;
      if (keys.current.launch) launch();
      if (cooldown > 0) cooldown -= 1;

      if (ball.live) {
        ball.vy += 0.18;
        ball.x += ball.vx;
        ball.y += ball.vy;
        if (ball.x < 16) {
          ball.x = 16;
          ball.vx *= -0.82;
        }
        if (ball.x > 344) {
          ball.x = 344;
          ball.vx *= -0.82;
        }
        if (ball.y < 16) {
          ball.y = 16;
          ball.vy *= -0.82;
        }
        if (ball.x > 308 && ball.y > 210 && ball.vx > 0) {
          ball.x = 308;
          ball.vx *= -0.7;
        }

        bumpers.forEach((bumper) => {
          const dx = ball.x - bumper.x;
          const dy = ball.y - bumper.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          if (dist < bumper.r + 8 && cooldown === 0) {
            ball.vx = (dx / dist) * 6.4;
            ball.vy = (dy / dist) * 6.4;
            cooldown = 6;
            addScore(100);
          }
        });

        RAMPS.forEach((ramp) => {
          if (hitSegment(ball, ramp, 8, 0.92) && cooldown === 0) {
            cooldown = 4;
            addScore(250);
          }
        });
        SLINGS.forEach((sling) => {
          if (hitSegment(ball, sling, 8, 1.15) && cooldown === 0) {
            cooldown = 4;
            addScore(50);
          }
        });

        const flip = (fx: number, angle: number) => {
          const ex = fx + Math.cos(angle) * 54;
          const ey = 500 + Math.sin(angle) * 54;
          const dx = ball.x - fx;
          const dy = ball.y - 500;
          const len = Math.hypot(ex - fx, ey - 500);
          const t = Math.max(0, Math.min(1, (dx * (ex - fx) + dy * (ey - 500)) / (len * len)));
          const px = fx + (ex - fx) * t;
          const py = 500 + (ey - 500) * t;
          if (Math.hypot(ball.x - px, ball.y - py) < 12 && ball.vy > 0) {
            ball.vy = -7.4 - Math.abs(Math.cos(angle)) * 2;
            ball.vx += (ball.x - 180) * 0.03;
            addScore(10);
          }
        };
        flip(108, leftAngle);
        flip(248, rightAngle);
        if (ball.y > 548) loseBall();
      }

      ctx.fillStyle = '#0b1d3a';
      ctx.fillRect(0, 0, 360, 560);
      ctx.strokeStyle = '#d4b15a';
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 8, 344, 544);
      ctx.fillStyle = '#16325c';
      ctx.fillRect(308, 200, 36, 340);
      ctx.fillStyle = '#f2f2f2';
      ctx.font = '14px Tahoma';
      ctx.fillText(`SCORE ${scoreRef.current}`, 16, 28);
      ctx.fillText(`BALLS ${Math.max(ballsRef.current, 0)}`, 250, 28);
      ctx.fillStyle = '#9ad0ff';
      ctx.font = '11px Tahoma';
      ctx.fillText('SPACE CADET', 132, 48);

      ctx.strokeStyle = '#7ec8ff';
      ctx.lineWidth = 8;
      RAMPS.forEach((ramp) => {
        ctx.beginPath();
        ctx.moveTo(ramp.x1, ramp.y1);
        ctx.lineTo(ramp.x2, ramp.y2);
        ctx.stroke();
      });
      ctx.strokeStyle = '#f0a030';
      ctx.lineWidth = 7;
      SLINGS.forEach((sling) => {
        ctx.beginPath();
        ctx.moveTo(sling.x1, sling.y1);
        ctx.lineTo(sling.x2, sling.y2);
        ctx.stroke();
      });

      bumpers.forEach((bumper) => {
        ctx.beginPath();
        ctx.fillStyle = '#e23b3b';
        ctx.arc(bumper.x, bumper.y, bumper.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = '#ffd36a';
        ctx.arc(bumper.x, bumper.y, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.strokeStyle = '#f0d27a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(108, 500);
      ctx.lineTo(108 + Math.cos(leftAngle) * 54, 500 + Math.sin(leftAngle) * 54);
      ctx.moveTo(248, 500);
      ctx.lineTo(248 + Math.cos(rightAngle) * 54, 500 + Math.sin(rightAngle) * 54);
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = '#f4f4f4';
      ctx.arc(ball.x, ball.y, 8, 0, Math.PI * 2);
      ctx.fill();

      if (ballsRef.current <= 0) {
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(40, 240, 280, 70);
        ctx.fillStyle = '#fff';
        ctx.font = '18px Tahoma';
        ctx.fillText('GAME OVER', 124, 270);
        ctx.font = '12px Tahoma';
        ctx.fillText('Press New game', 132, 292);
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    const down = (event: KeyboardEvent) => {
      if (event.key === 'z' || event.key === 'Z' || event.key === 'ArrowLeft') keys.current.left = true;
      if (event.key === '/' || event.key === 'ArrowRight') keys.current.right = true;
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        keys.current.launch = true;
      }
    };
    const up = (event: KeyboardEvent) => {
      if (event.key === 'z' || event.key === 'Z' || event.key === 'ArrowLeft') keys.current.left = false;
      if (event.key === '/' || event.key === 'ArrowRight') keys.current.right = false;
      if (event.key === ' ' || event.key === 'Enter') keys.current.launch = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const reset = () => {
    scoreRef.current = 0;
    ballsRef.current = 3;
    setScore(0);
    setBalls(3);
  };

  return (
    <div className="pin-app">
      <div className="pin-hud">
        Score {score} · Balls {Math.max(balls, 0)} · Z and / flippers · Space launches
        <button onClick={reset}>New game</button>
      </div>
      <canvas ref={canvasRef} width={360} height={560} />
      <div className="pin-controls">
        <button
          onPointerDown={() => {
            keys.current.left = true;
          }}
          onPointerUp={() => {
            keys.current.left = false;
          }}
        >
          Left flipper
        </button>
        <button
          onClick={() => {
            keys.current.launch = true;
            window.setTimeout(() => {
              keys.current.launch = false;
            }, 80);
          }}
        >
          Launch
        </button>
        <button
          onPointerDown={() => {
            keys.current.right = true;
          }}
          onPointerUp={() => {
            keys.current.right = false;
          }}
        >
          Right flipper
        </button>
      </div>
    </div>
  );
}
