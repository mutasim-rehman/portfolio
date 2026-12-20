import { useEffect, useRef, useState } from 'react';

type Segment = { x1: number; y1: number; x2: number; y2: number };

const W = 420;
const H = 680;

const RAMPS: Segment[] = [
  { x1: 58, y1: 430, x2: 92, y2: 250 },
  { x1: 92, y1: 250, x2: 150, y2: 168 },
  { x1: 292, y1: 250, x2: 348, y2: 430 },
];

const SLINGS: Segment[] = [
  { x1: 78, y1: 500, x2: 132, y2: 548 },
  { x1: 288, y1: 548, x2: 342, y2: 500 },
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
  const [mission, setMission] = useState('Launch Ramp To Accept Target Practice');
  const keys = useRef({ left: false, right: false, launch: false });
  const scoreRef = useRef(0);
  const ballsRef = useRef(3);
  const missionRef = useRef(mission);

  const setMissionSafe = (text: string) => {
    if (missionRef.current === text) return;
    missionRef.current = text;
    setMission(text);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const ball = { x: 372, y: 560, vx: 0, vy: 0, live: false };
    let leftAngle = 0.55;
    let rightAngle = Math.PI - 0.55;
    let frame = 0;
    let cooldown = 0;
    let flash = 0;
    const bumpers = [
      { x: 168, y: 168, r: 20 },
      { x: 228, y: 138, r: 20 },
      { x: 286, y: 186, r: 18 },
    ];
    const stars = Array.from({ length: 70 }, (_, index) => ({
      x: (index * 67) % W,
      y: (index * 97) % H,
      r: index % 5 === 0 ? 1.4 : 0.7,
    }));

    const addScore = (points: number) => {
      scoreRef.current += points;
      setScore(scoreRef.current);
    };

    const launch = () => {
      if (ball.live || ballsRef.current <= 0) return;
      ball.live = true;
      ball.x = 372;
      ball.y = 560;
      ball.vx = -0.3;
      ball.vy = -13.2;
      setMissionSafe('Hit The Launch Ramp');
    };

    const loseBall = () => {
      ball.live = false;
      ball.x = 372;
      ball.y = 560;
      ball.vx = 0;
      ball.vy = 0;
      ballsRef.current -= 1;
      setBalls(ballsRef.current);
      setMissionSafe(ballsRef.current <= 0 ? 'Game Over' : 'Launch Ramp To Accept Target Practice');
    };

    const drawTable = () => {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#12081c');
      sky.addColorStop(1, '#05030a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#d7e7ff';
      stars.forEach((star) => {
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.beginPath();
      ctx.moveTo(46, 28);
      ctx.lineTo(374, 28);
      ctx.lineTo(404, 652);
      ctx.lineTo(16, 652);
      ctx.closePath();
      const felt = ctx.createLinearGradient(0, 40, 0, 640);
      felt.addColorStop(0, '#1a2458');
      felt.addColorStop(0.45, '#12183a');
      felt.addColorStop(1, '#0a0d22');
      ctx.fillStyle = felt;
      ctx.fill();
      ctx.strokeStyle = '#8d93b8';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#2a1848';
      ctx.beginPath();
      ctx.moveTo(372, 250);
      ctx.lineTo(404, 250);
      ctx.lineTo(404, 640);
      ctx.lineTo(356, 640);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#c9b6ff';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      RAMPS.forEach((ramp) => {
        ctx.beginPath();
        ctx.moveTo(ramp.x1, ramp.y1);
        ctx.lineTo(ramp.x2, ramp.y2);
        ctx.stroke();
      });
      ctx.strokeStyle = '#6d4dff';
      ctx.lineWidth = 4;
      RAMPS.forEach((ramp) => {
        ctx.beginPath();
        ctx.moveTo(ramp.x1, ramp.y1);
        ctx.lineTo(ramp.x2, ramp.y2);
        ctx.stroke();
      });

      const glow = ctx.createRadialGradient(210, 560, 8, 210, 590, 90);
      glow.addColorStop(0, 'rgba(186, 92, 255, 0.85)');
      glow.addColorStop(1, 'rgba(186, 92, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(150, 520);
      ctx.lineTo(210, 640);
      ctx.lineTo(270, 520);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.strokeStyle = flash > 0 ? '#ffffff' : '#39e6ff';
      ctx.lineWidth = 8;
      ctx.arc(210, 340, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = '#ff4d6d';
      ctx.lineWidth = 3;
      ctx.arc(210, 340, 30, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i += 1) {
        const angle = (i / 12) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? '#39e6ff' : '#ff4d6d';
        ctx.beginPath();
        ctx.arc(210 + Math.cos(angle) * 46, 340 + Math.sin(angle) * 46, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7df9ff';
      ctx.beginPath();
      ctx.arc(210, 340, 10, 0, Math.PI * 2);
      ctx.fill();

      bumpers.forEach((bumper) => {
        ctx.beginPath();
        ctx.fillStyle = '#f4f4f4';
        ctx.arc(bumper.x, bumper.y, bumper.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = '#e23b3b';
        ctx.arc(bumper.x, bumper.y, bumper.r - 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = '#fff4c8';
        ctx.arc(bumper.x, bumper.y, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#f0c43a';
      for (let i = 0; i < 4; i += 1) {
        ctx.fillRect(318, 300 + i * 22, 16, 12);
        ctx.fillStyle = '#d7263d';
        ctx.fillRect(322, 303 + i * 22, 8, 6);
        ctx.fillStyle = '#f0c43a';
      }

      ctx.strokeStyle = '#ff5a3c';
      ctx.lineWidth = 8;
      SLINGS.forEach((sling) => {
        ctx.beginPath();
        ctx.moveTo(sling.x1, sling.y1);
        ctx.lineTo(sling.x2, sling.y2);
        ctx.stroke();
      });
    };

    const step = () => {
      leftAngle += ((keys.current.left ? -0.72 : 0.58) - leftAngle) * 0.35;
      rightAngle += ((keys.current.right ? Math.PI + 0.72 : Math.PI - 0.58) - rightAngle) * 0.35;
      if (keys.current.launch) launch();
      if (cooldown > 0) cooldown -= 1;
      if (flash > 0) flash -= 1;

      if (ball.live) {
        ball.vy += 0.17;
        ball.x += ball.vx;
        ball.y += ball.vy;
        if (ball.x < 36) {
          ball.x = 36;
          ball.vx *= -0.82;
        }
        if (ball.x > 384) {
          ball.x = 384;
          ball.vx *= -0.82;
        }
        if (ball.y < 40) {
          ball.y = 40;
          ball.vy *= -0.82;
        }
        if (ball.x > 348 && ball.y > 250 && ball.vx > 0) {
          ball.x = 348;
          ball.vx *= -0.72;
        }

        bumpers.forEach((bumper) => {
          const dx = ball.x - bumper.x;
          const dy = ball.y - bumper.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          if (dist < bumper.r + 8 && cooldown === 0) {
            ball.vx = (dx / dist) * 6.6;
            ball.vy = (dy / dist) * 6.6;
            cooldown = 6;
            flash = 8;
            addScore(100);
            setMissionSafe('Shoot The Wormhole');
          }
        });

        const hole = Math.hypot(ball.x - 210, ball.y - 340);
        if (hole < 16 && cooldown === 0) {
          ball.vy = -8;
          ball.vx = (Math.random() - 0.5) * 6;
          cooldown = 10;
          flash = 12;
          addScore(500);
          setMissionSafe('Target Practice Complete');
        }

        RAMPS.forEach((ramp) => {
          if (hitSegment(ball, ramp, 8, 0.92) && cooldown === 0) {
            cooldown = 4;
            flash = 6;
            addScore(250);
            setMissionSafe('Launch Ramp Accepted');
          }
        });
        SLINGS.forEach((sling) => {
          if (hitSegment(ball, sling, 8, 1.15) && cooldown === 0) {
            cooldown = 4;
            addScore(50);
          }
        });

        const flip = (fx: number, angle: number) => {
          const ex = fx + Math.cos(angle) * 58;
          const ey = 575 + Math.sin(angle) * 58;
          const dx = ball.x - fx;
          const dy = ball.y - 575;
          const len = Math.hypot(ex - fx, ey - 575);
          const t = Math.max(0, Math.min(1, (dx * (ex - fx) + dy * (ey - 575)) / (len * len)));
          const px = fx + (ex - fx) * t;
          const py = 575 + (ey - 575) * t;
          if (Math.hypot(ball.x - px, ball.y - py) < 12 && ball.vy > 0) {
            ball.vy = -7.6 - Math.abs(Math.cos(angle)) * 2;
            ball.vx += (ball.x - 210) * 0.03;
            addScore(10);
          }
        };
        flip(132, leftAngle);
        flip(286, rightAngle);
        if (ball.y > 650) loseBall();
      }

      drawTable();

      ctx.strokeStyle = '#e8eefc';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(132, 575);
      ctx.lineTo(132 + Math.cos(leftAngle) * 58, 575 + Math.sin(leftAngle) * 58);
      ctx.moveTo(286, 575);
      ctx.lineTo(286 + Math.cos(rightAngle) * 58, 575 + Math.sin(rightAngle) * 58);
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = '#f7fbff';
      ctx.shadowColor = '#9ad7ff';
      ctx.shadowBlur = 8;
      ctx.arc(ball.x, ball.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      if (ballsRef.current <= 0) {
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(70, 300, 280, 70);
        ctx.fillStyle = '#fff';
        ctx.font = '20px Tahoma';
        ctx.fillText('GAME OVER', 150, 332);
        ctx.font = '12px Tahoma';
        ctx.fillText('Press New game', 162, 352);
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
    setMissionSafe('Launch Ramp To Accept Target Practice');
  };

  return (
    <div className="pin-app">
      <div className="pin-stage">
        <canvas ref={canvasRef} width={W} height={H} />
        <aside className="pin-crt">
          <div className="pin-logo">
            <span>3D Pinball</span>
            <strong>Space Cadet</strong>
          </div>
          <div className="pin-ballno">BALL {Math.max(balls, 0)}</div>
          <div className="pin-scorebox">{String(score).padStart(8, '0')}</div>
          <div className="pin-mission">{mission}</div>
          <p>Z and / flippers. Space launches.</p>
          <button onClick={reset}>New game</button>
        </aside>
      </div>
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
