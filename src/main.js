import * as THREE from 'three';

const root = document.querySelector('#game');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aa58c);
scene.fog = new THREE.FogExp2(0x9aa58c, 0.012);

const camera = new THREE.PerspectiveCamera(
  74,
  window.innerWidth / window.innerHeight,
  0.1,
  220
);

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: 'high-performance'
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = false;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc8d8e8, 0x283322, 2));

const sun = new THREE.DirectionalLight(0xffe2b0, 2.1);
sun.position.set(-35, 60, 20);
scene.add(sun);

const mat = (color, roughness = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness });

const groundMat = mat(0x34452e);
const trunkMat = mat(0x493626);
const leafMat = mat(0x1c3821);
const concrete = mat(0x55564f);
const rust = mat(0x65483a);
const zombieSkin = mat(0x687c58);
const dark = mat(0x252a25);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(220, 220),
  groundMat
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
scene.add(ground);

const grid = new THREE.GridHelper(
  220,
  55,
  0x46553c,
  0x3c4a35
);
grid.position.y = -0.06;
scene.add(grid);

function box(x, y, z, sx, sy, sz, material) {
  const object = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    material
  );
  object.position.set(x, y, z);
  scene.add(object);
  return object;
}

function tree(x, z, scale = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.22 * scale,
      0.36 * scale,
      3.2 * scale,
      6
    ),
    trunkMat
  );
  trunk.position.set(x, 1.6 * scale, z);
  scene.add(trunk);

  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(1.65 * scale, 4.2 * scale, 7),
    leafMat
  );
  crown.position.set(x, 4.2 * scale, z);
  scene.add(crown);
}

// 固定随机数，让每次进入地图时物资位置一致
let seed = 9;

function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

// 森林
for (let i = 0; i < 105; i++) {
  const x = (rand() - 0.5) * 180;
  const z = (rand() - 0.5) * 180;

  if (Math.hypot(x, z) < 13) continue;

  tree(x, z, 0.7 + rand() * 0.65);
}

// 废弃建筑
box(16, 1.5, -7, 13, 3, 11, concrete);
box(16, 3.25, -7, 14, 0.45, 12, rust);
box(9.4, 1.1, -1.45, 0.4, 2.2, 1.4, dark);

for (let i = 0; i < 5; i++) {
  box(16 + i * 2.2, 0.15, 4, 1.2, 0.3, 1.2, dark);
}

// 公路
box(0, 0.005, 25, 7, 0.03, 100, mat(0x30332e));

// 玩家数据
const player = {
  pos: new THREE.Vector3(0, 0, 0),
  yaw: 0,
  pitch: 0,
  health: 100,
  hunger: 100,
  thirst: 100,
  wood: 0,
  food: 0,
  water: 0,
  run: false
};

camera.position.set(0, 1.65, 0);

// 物资
const pickups = [];

function pickup(x, z, type) {
  let color = 0x98612e;

  if (type === '食物') color = 0x9d3f2c;
  if (type === '饮水') color = 0x3d83bb;
  if (type === '石头') color = 0x858b8b;

  const geometry = type === '石头'
    ? new THREE.DodecahedronGeometry(0.45)
    : new THREE.BoxGeometry(0.75, 0.65, 0.65);

  const mesh = new THREE.Mesh(geometry, mat(color));
  mesh.position.set(x, 0.48, z);
  scene.add(mesh);

  pickups.push({ mesh, type });
}

for (let i = 0; i < 20; i++) {
  const x = (rand() - 0.5) * 85;
  const z = (rand() - 0.5) * 85;

  if (Math.hypot(x, z) < 8) continue;

  pickup(x, z, i % 3 === 0 ? '石头' : '木材');
}

pickup(14, -2, '食物');
pickup(18, -2, '饮水');
pickup(12, -2, '木材');

// 丧尸
const zombies = [];

function zombie(x, z) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 0.78, 4, 7),
    zombieSkin
  );
  body.position.y = 1.05;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 8, 7),
    zombieSkin
  );
  head.position.y = 1.82;
  group.add(head);

  const eyeMaterial = new THREE.MeshBasicMaterial({
    color: 0xaa241b
  });

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 6, 6),
      eyeMaterial
    );

    eye.position.set(side * 0.11, 1.86, -0.25);
    group.add(eye);
  }

  const armGeometry = new THREE.BoxGeometry(0.18, 0.8, 0.18);

  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(armGeometry, dark);
    arm.position.set(side * 0.52, 1.1, -0.08);
    arm.rotation.x = -0.7;
    group.add(arm);
  }

  group.position.set(x, 0, z);
  scene.add(group);

  zombies.push({
    g: group,
    hp: 100,
    hit: 0
  });
}

for (let i = 0; i < 7; i++) {
  const angle = rand() * Math.PI * 2;
  const distance = 18 + rand() * 32;

  zombie(
    Math.cos(angle) * distance,
    Math.sin(angle) * distance
  );
}

// 手机触摸控制
const joy = document.querySelector('#joy');
const knob = document.querySelector('#knob');
const look = document.querySelector('#lookzone');

let joyVec = { x: 0, y: 0 };
let joyId = null;
let lookId = null;
let lastLook = { x: 0, y: 0 };

joy.addEventListener('pointerdown', event => {
  joyId = event.pointerId;
  joy.setPointerCapture(joyId);
  moveJoy(event);
});

joy.addEventListener('pointermove', event => {
  if (event.pointerId === joyId) {
    moveJoy(event);
  }
});

function moveJoy(event) {
  const rect = joy.getBoundingClientRect();

  let x = (event.clientX - rect.left - rect.width / 2)
    / (rect.width * 0.38);

  let y = (event.clientY - rect.top - rect.height / 2)
    / (rect.height * 0.38);

  const length = Math.hypot(x, y);

  if (length > 1) {
    x /= length;
    y /= length;
  }

  joyVec = { x, y };

  knob.style.transform =
    `translate(${x * 43}px, ${y * 43}px)`;
}

function releaseJoy(event) {
  if (event.pointerId !== joyId) return;

  joyId = null;
  joyVec = { x: 0, y: 0 };
  knob.style.transform = 'translate(0,0)';
}

joy.addEventListener('pointerup', releaseJoy);
joy.addEventListener('pointercancel', releaseJoy);

look.addEventListener('pointerdown', event => {
  lookId = event.pointerId;

  lastLook = {
    x: event.clientX,
    y: event.clientY
  };

  look.setPointerCapture(lookId);
});

look.addEventListener('pointermove', event => {
  if (event.pointerId !== lookId) return;

  const dx = event.clientX - lastLook.x;
  const dy = event.clientY - lastLook.y;

  lastLook = {
    x: event.clientX,
    y: event.clientY
  };

  player.yaw -= dx * 0.004;

  player.pitch = Math.max(
    -1.15,
    Math.min(1.15, player.pitch - dy * 0.0035)
  );
});

look.addEventListener('pointerup', event => {
  if (event.pointerId === lookId) {
    lookId = null;
  }
});

look.addEventListener('pointercancel', () => {
  lookId = null;
});

// 奔跑按钮
const runButton = document.querySelector('#run');

runButton.addEventListener('click', () => {
  player.run = !player.run;
  runButton.textContent = '奔跑：' + (player.run ? '开' : '关');
});

// 消息提示
let msgTimer = 0;

function message(text) {
  document.querySelector('#centerMsg').textContent = text;
  msgTimer = 2;
}

// 玩家朝向
function forward() {
  return new THREE.Vector3(
    -Math.sin(player.yaw),
    0,
    -Math.cos(player.yaw)
  );
}

// 攻击
function attack() {
  const direction = forward();

  let best = null;
  let bestDistance = 2.8;

  for (const z of zombies) {
    const difference = z.g.position.clone().sub(player.pos);
    difference.y = 0;

    const distance = difference.length();

    if (distance < bestDistance) {
      difference.normalize();

      if (difference.dot(direction) > 0.25) {
        best = z;
        bestDistance = distance;
      }
    }
  }

  if (!best) {
    message('没有击中目标');
    return;
  }

  best.hp -= 45;

  best.g.scale.setScalar(
    best.hp > 0 ? 0.92 : 0.01
  );

  if (best.hp <= 0) {
    scene.remove(best.g);
    zombies.splice(zombies.indexOf(best), 1);
    message('感染者已被击倒');
  } else {
    message('命中感染者');
  }
}

// 采集
function collect() {
  let bestIndex = -1;
  let bestDistance = 3.2;

  pickups.forEach((item, index) => {
    const distance = item.mesh.position.distanceTo(
      new THREE.Vector3(player.pos.x, 0.5, player.pos.z)
    );

    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  });

  if (bestIndex < 0) {
    message('附近没有可采集物资');
    return;
  }

  const item = pickups[bestIndex];

  if (item.type === '木材') player.wood += 2;
  if (item.type === '石头') player.wood += 1;
  if (item.type === '食物') player.food++;
  if (item.type === '饮水') player.water++;

  scene.remove(item.mesh);
  pickups.splice(bestIndex, 1);

  message('获得 ' + item.type);
}

// 使用食物和水
function useSupply() {
  if (player.food > 0 && player.hunger < 90) {
    player.food--;
    player.hunger = Math.min(100, player.hunger + 32);
    message('食用罐头，饥饿缓解');
  } else if (player.water > 0 && player.thirst < 90) {
    player.water--;
    player.thirst = Math.min(100, player.thirst + 38);
    message('饮用净水，口渴缓解');
  } else {
    message('没有需要使用的补给');
  }
}

// 按钮事件
document.querySelector('#attack').addEventListener('click', attack);
document.querySelector('#collect').addEventListener('click', collect);
document.querySelector('#use').addEventListener('click', useSupply);

// 游戏开始
document.querySelector('#startBtn').addEventListener('click', () => {
  document.querySelector('#start').style.display = 'none';

  last = performance.now();
  requestAnimationFrame(loop);
});

// 重新开始
document.querySelector('#restart').addEventListener('click', () => {
  location.reload();
});

// 游戏时间
let last = 0;
let elapsed = 0;

// 主循环
function loop(now) {
  if (player.health <= 0) {
    document.querySelector('#dead').style.display = 'flex';
    return;
  }

  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  elapsed += dt;

  const direction = forward();

  const right = new THREE.Vector3(
    -direction.z,
    0,
    direction.x
  );

  const movement = right
    .multiplyScalar(joyVec.x)
    .add(direction.multiplyScalar(-joyVec.y));

  if (movement.length() > 1) {
    movement.normalize();
  }

  const speed = player.run ? 6.0 : 3.6;

  player.pos.addScaledVector(movement, speed * dt);

  player.pos.x = Math.max(-100, Math.min(100, player.pos.x));
  player.pos.z = Math.max(-100, Math.min(100, player.pos.z));

  // 摄像机跟随玩家
  camera.position.set(
    player.pos.x,
    1.65,
    player.pos.z
  );

  camera.rotation.order = 'YXZ';
  camera.rotation.set(player.pitch, player.yaw, 0);

  // 丧尸追踪玩家
  for (const z of zombies) {
    const difference = player.pos.clone().sub(z.g.position);
    difference.y = 0;

    const distance = difference.length();

    if (distance < 24) {
      difference.normalize();

      if (distance > 1.35) {
        z.g.position.addScaledVector(
          difference,
          1.15 * dt
        );
      }

      z.g.rotation.y = Math.atan2(
        difference.x,
        difference.z
      );

      if (distance < 1.55) {
        z.hit -= dt;

        if (z.hit <= 0) {
          player.health = Math.max(0, player.health - 7);
          z.hit = 1.35;
          message('你正在受到感染者攻击！');
        }
      }
    }
  }

  // 饥饿和口渴
  if (
    Math.floor(elapsed / 5) !==
    Math.floor((elapsed - dt) / 5)
  ) {
    player.hunger = Math.max(0, player.hunger - 0.65);
    player.thirst = Math.max(0, player.thirst - 1.0);

    if (player.hunger === 0 || player.thirst === 0) {
      player.health = Math.max(0, player.health - 0.8);
    }
  }

  // 昼夜变化
  const phase = (elapsed / 150) % 1;

  const daylight = 0.45 + 0.55 * Math.max(
    0,
    Math.sin(phase * Math.PI * 2 + 0.7)
  );

  sun.intensity = 0.35 + 1.8 * daylight;

  scene.fog.color.setHSL(
    0.25,
    0.12,
    0.18 + 0.35 * daylight
  );

  scene.background.copy(scene.fog.color);

  // 更新状态栏
  document.querySelector('#stats').innerHTML =
    `生命 ${player.health.toFixed(0)}<br>` +
    `饥饿 ${player.hunger.toFixed(0)}<br>` +
    `口渴 ${player.thirst.toFixed(0)}<br>` +
    `木材 ${player.wood}<br>` +
    `食物 ${player.food} · 水 ${player.water}`;

  document.querySelector('#objective').innerHTML =
    `荒野生存 · 第 ${1 + Math.floor(elapsed / 150)} 天<br>` +
    `感染者剩余：${zombies.length} · 补给点：${pickups.length}`;

  // 消息自动消失
  if (msgTimer > 0) {
    msgTimer -= dt;

    if (msgTimer <= 0) {
      document.querySelector('#centerMsg').textContent = '';
    }
  }

  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

// 屏幕尺寸变化
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});
