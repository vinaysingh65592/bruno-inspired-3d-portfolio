import * as CANNON from 'cannon-es';

/**
 * Production-tuned Cannon-es physics engine:
 * - Solid Box ground (cannon-es world.rayTest ignores Plane shapes)
 * - Calls updateAABB() on every static & sleeping dynamic body after transform setup
 * - 4-wheel RaycastVehicle with suspension stiffness/damping, drift friction slip drop,
 *   nitro boost reserve, angular velocity clamping, and fixed 1/60 substepping
 */
export class Physics {
  constructor(onImpact) {
    this.onImpact = onImpact;
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -18.5, 0),
    });
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.allowSleep = true;
    this.world.defaultContactMaterial.friction = 0.38;

    this.groundMaterial = new CANNON.Material('ground');
    this.propMaterial = new CANNON.Material('prop');
    this.bumpMaterial = new CANNON.Material('bump');

    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.propMaterial, this.groundMaterial, {
        friction: 0.48,
        restitution: 0.2,
      })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.propMaterial, this.propMaterial, {
        friction: 0.42,
        restitution: 0.25,
      })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.bumpMaterial, this.propMaterial, {
        friction: 0.3,
        restitution: 0.35,
      })
    );

    this.dynamicBodies = [];
    this.destructibleBoxes = [];
    this.flippedTimer = 0;
    this.nitro = 100;
    this.isBoosting = false;

    this._buildGroundAndWalls();
    this._buildVehicle();
  }

  _buildGroundAndWalls() {
    // Solid thick Box ground so cannon-es world.rayTest hits reliably everywhere
    const groundBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Box(new CANNON.Vec3(120, 1, 120)),
      material: this.groundMaterial,
    });
    groundBody.position.set(0, -1, 0);
    groundBody.updateAABB();
    this.world.addBody(groundBody);

    // Solid outer perimeter walls enclosing the drivable meadow well BEFORE the mountains
    const boundX = 68;
    const boundZ = 55;
    const walls = [
      { pos: [0, 3, -boundZ], half: [boundX + 2, 5, 1.4] },
      { pos: [0, 3, boundZ], half: [boundX + 2, 5, 1.4] },
      { pos: [-boundX, 3, 0], half: [1.4, 5, boundZ + 2] },
      { pos: [boundX, 3, 0], half: [1.4, 5, boundZ + 2] },
    ];
    for (const w of walls) {
      const body = new CANNON.Body({
        type: CANNON.Body.STATIC,
        shape: new CANNON.Box(new CANNON.Vec3(...w.half)),
        material: this.groundMaterial,
      });
      body.position.set(...w.pos);
      body.updateAABB();
      this.world.addBody(body);
    }
  }

  _buildVehicle() {
    this.chassisBody = new CANNON.Body({
      mass: 165,
      position: new CANNON.Vec3(0, 0.95, 36),
      linearDamping: 0.08,
      angularDamping: 0.5,
      allowSleep: false,
    });
    // Spawn facing East (+X) along the circuit toward Skills Arena
    this.chassisBody.quaternion.setFromEuler(0, -Math.PI * 0.5, 0);

    // Low center of mass for grounded, joyful driving
    this.chassisBody.addShape(
      new CANNON.Box(new CANNON.Vec3(0.86, 0.34, 1.54)),
      new CANNON.Vec3(0, 0.08, 0)
    );
    this.chassisBody.addShape(
      new CANNON.Box(new CANNON.Vec3(0.72, 0.28, 0.62)),
      new CANNON.Vec3(0, 0.6, 0)
    );

    this.chassisBody.addEventListener('collide', (e) => {
      const impact = Math.abs(e.contact.getImpactVelocityAlongNormal());
      if (impact > 2.0) {
        const bp = e.body.position;
        this.onImpact?.(impact, e.body, { x: bp.x, y: bp.y, z: bp.z });
      }
    });

    // indexRightAxis=0 (+X right), indexUpAxis=1 (+Y up), indexForwardAxis=2 (+Z; forwardWS=-Z)
    this.vehicle = new CANNON.RaycastVehicle({
      chassisBody: this.chassisBody,
      indexRightAxis: 0,
      indexUpAxis: 1,
      indexForwardAxis: 2,
    });

    const wheelOptions = {
      radius: 0.45,
      directionLocal: new CANNON.Vec3(0, -1, 0),
      suspensionStiffness: 42,
      suspensionRestLength: 0.38,
      frictionSlip: 2.9,
      dampingRelaxation: 3.1,
      dampingCompression: 4.8,
      maxSuspensionForce: 100000,
      rollInfluence: 0.12,
      axleLocal: new CANNON.Vec3(1, 0, 0),
      chassisConnectionPointLocal: new CANNON.Vec3(),
      maxSuspensionTravel: 0.36,
      customSlidingRotationalSpeed: -24,
      useCustomSlidingRotationalSpeed: true,
    };

    const wheelPositions = [
      new CANNON.Vec3(-0.95, -0.04, -0.98), // Front Left
      new CANNON.Vec3(0.95, -0.04, -0.98),  // Front Right
      new CANNON.Vec3(-0.95, -0.04, 0.98),  // Rear Left
      new CANNON.Vec3(0.95, -0.04, 0.98),   // Rear Right
    ];

    for (const wp of wheelPositions) {
      this.vehicle.addWheel({ ...wheelOptions, chassisConnectionPointLocal: wp });
    }

    this.vehicle.addToWorld(this.world);
  }

  addStaticBox({ halfExtents, position, quaternion = null, rotationY = 0, material = null }) {
    const body = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Box(new CANNON.Vec3(halfExtents.x, halfExtents.y, halfExtents.z)),
      material: material || this.groundMaterial,
    });
    body.position.set(position.x, position.y, position.z);
    if (quaternion) body.quaternion.set(quaternion.x, quaternion.y, quaternion.z, quaternion.w);
    else if (rotationY) body.quaternion.setFromEuler(0, rotationY, 0);
    body.updateAABB();
    this.world.addBody(body);
    return body;
  }

  addStaticCylinder({ radius, height, position }) {
    const body = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Cylinder(radius, radius, height, 8),
      material: this.groundMaterial,
    });
    body.position.set(position.x, position.y, position.z);
    body.updateAABB();
    this.world.addBody(body);
    return body;
  }

  addStaticSphere({ radius, position }) {
    const body = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Sphere(radius),
      material: this.groundMaterial,
    });
    body.position.set(position.x, position.y, position.z);
    body.updateAABB();
    this.world.addBody(body);
    return body;
  }

  addSpeedBump({ position, width, length, height, rotationY = 0 }) {
    // Low gently angled bump box that gives suspension a tactile hop
    const q = new CANNON.Quaternion().setFromEuler(0, rotationY, 0);
    return this.addStaticBox({
      halfExtents: { x: width / 2, y: height / 2, z: length / 2 },
      position: { x: position.x, y: height * 0.25, z: position.z },
      quaternion: q,
      material: this.bumpMaterial,
    });
  }

  addRamp({ halfExtents, position, quaternion }) {
    return this.addStaticBox({ halfExtents, position, quaternion });
  }

  addDynamicBox(mesh, { halfExtents, position, rotationY = 0, mass = 1.2, sleep = true, destructible = false }) {
    const body = new CANNON.Body({
      mass,
      shape: new CANNON.Box(new CANNON.Vec3(halfExtents.x, halfExtents.y, halfExtents.z)),
      position: new CANNON.Vec3(position.x, position.y, position.z),
      material: this.propMaterial,
      linearDamping: 0.14,
      angularDamping: 0.26,
      sleepSpeedLimit: 0.18,
      sleepTimeLimit: 0.45,
    });
    if (rotationY) body.quaternion.setFromEuler(0, rotationY, 0);
    body.updateAABB();
    if (sleep) body.sleep();
    this.world.addBody(body);
    const entry = { mesh, body, home: { ...position }, homeRotY: rotationY, destructible, hitCount: 0 };
    this.dynamicBodies.push(entry);
    if (destructible) this.destructibleBoxes.push(entry);
    return entry;
  }

  addDynamicCylinder(mesh, { radius, height, position, mass = 0.65 }) {
    const body = new CANNON.Body({
      mass,
      shape: new CANNON.Cylinder(radius * 0.72, radius, height, 8),
      position: new CANNON.Vec3(position.x, position.y, position.z),
      material: this.propMaterial,
      linearDamping: 0.16,
      angularDamping: 0.28,
      sleepSpeedLimit: 0.2,
      sleepTimeLimit: 0.5,
    });
    body.updateAABB();
    body.sleep();
    this.world.addBody(body);
    const entry = { mesh, body, home: { ...position }, homeRotY: 0 };
    this.dynamicBodies.push(entry);
    return entry;
  }

  applyControls(inputState, dt = 1 / 60) {
    const wantsBoost = inputState.boost && Math.abs(inputState.throttle) > 0.1 && this.nitro > 4;
    this.isBoosting = wantsBoost;

    if (wantsBoost) {
      this.nitro = Math.max(0, this.nitro - dt * 36);
    } else {
      this.nitro = Math.min(100, this.nitro + dt * 20);
    }

    const maxForce = wantsBoost ? 1020 : 680;
    const maxSpeed = wantsBoost ? 28 : 18.5;
    const speed = this.chassisBody.velocity.length();

    let force = inputState.throttle * maxForce;
    if (speed > maxSpeed && Math.abs(inputState.throttle) > 0) {
      force *= 0.22;
    }

    // All-wheel drive for tactile ramps & speed bumps
    this.vehicle.applyEngineForce(force * 0.85, 0);
    this.vehicle.applyEngineForce(force * 0.85, 1);
    this.vehicle.applyEngineForce(force, 2);
    this.vehicle.applyEngineForce(force, 3);

    // Subtle speed-sensitive steering
    const steerLimit = clamp(0.56 - speed * 0.011, 0.3, 0.56);
    const steerVal = inputState.steer * steerLimit;
    this.vehicle.setSteeringValue(steerVal, 0);
    this.vehicle.setSteeringValue(steerVal, 1);

    // Handbrake (Space) adds rear drift by dropping rear wheel frictionSlip subtly
    const rearSlip = inputState.brake ? 1.15 : 2.9;
    this.vehicle.wheelInfos[2].frictionSlip = rearSlip;
    this.vehicle.wheelInfos[3].frictionSlip = rearSlip;

    const brakeFront = inputState.brake ? 22 : 0;
    const brakeRear = inputState.brake ? 48 : 0;
    this.vehicle.setBrake(brakeFront, 0);
    this.vehicle.setBrake(brakeFront, 1);
    this.vehicle.setBrake(brakeRear, 2);
    this.vehicle.setBrake(brakeRear, 3);
  }

  boostPulse(magnitude = 13) {
    const fwd = new CANNON.Vec3(0, 0, -1);
    this.chassisBody.quaternion.vmult(fwd, fwd);
    this.chassisBody.velocity.x += fwd.x * magnitude;
    this.chassisBody.velocity.z += fwd.z * magnitude;
    this.chassisBody.velocity.y += 1.6;
  }

  teleport(x, z, rotY = 0) {
    this.chassisBody.position.set(x, 1.05, z);
    this.chassisBody.quaternion.setFromEuler(0, rotY, 0);
    this.chassisBody.velocity.set(0, 0, 0);
    this.chassisBody.angularVelocity.set(0, 0, 0);
    this.chassisBody.updateAABB();
    this.flippedTimer = 0;
  }

  uprightInPlace() {
    const p = this.chassisBody.position;
    const fwd = new CANNON.Vec3(0, 0, -1);
    this.chassisBody.quaternion.vmult(fwd, fwd);
    const yaw = Math.atan2(-fwd.x, -fwd.z);
    this.teleport(p.x, p.z, yaw);
  }

  _clampAngularVelocity(body, maxRad = 4.2) {
    const av = body.angularVelocity;
    const len = av.length();
    if (len > maxRad) {
      const s = maxRad / len;
      av.x *= s;
      av.y *= s;
      av.z *= s;
    }
  }

  step(dt) {
    const safeDt = Math.min(dt, 0.05);
    this.world.step(1 / 60, safeDt, 4);

    // Prevent jitter / wild tumbling
    this._clampAngularVelocity(this.chassisBody, 4.2);

    // Anti-underground safety guard: chassis can never sink or tunnel beneath the floor
    if (this.chassisBody.position.y < 0.36) {
      this.chassisBody.position.y = 0.78;
      if (this.chassisBody.velocity.y < 0) this.chassisBody.velocity.y = 0;
      this.chassisBody.updateAABB();
    }

    // Auto-upright recovery if chassis lands upside down
    const up = new CANNON.Vec3(0, 1, 0);
    this.chassisBody.quaternion.vmult(up, up);
    if (up.y < 0.25 && this.chassisBody.velocity.length() < 3.5) {
      this.flippedTimer += safeDt;
      if (this.flippedTimer > 0.9) this.uprightInPlace();
    } else {
      this.flippedTimer = 0;
    }

    // Update wheel world transforms
    const wheelTransforms = [];
    for (let i = 0; i < this.vehicle.wheelInfos.length; i++) {
      this.vehicle.updateWheelTransform(i);
      const wt = this.vehicle.wheelInfos[i].worldTransform;
      wheelTransforms.push({
        position: wt.position,
        quaternion: wt.quaternion,
      });
    }

    // Sync dynamic prop meshes
    for (const item of this.dynamicBodies) {
      if (item.body.sleepState !== CANNON.Body.SLEEPING) {
        this._clampAngularVelocity(item.body, 8.0);
      }
      item.mesh.position.set(item.body.position.x, item.body.position.y, item.body.position.z);
      item.mesh.quaternion.set(
        item.body.quaternion.x,
        item.body.quaternion.y,
        item.body.quaternion.z,
        item.body.quaternion.w
      );
    }

    return wheelTransforms;
  }

  getSpeedAndSign() {
    const v = this.chassisBody.velocity;
    const fwd = new CANNON.Vec3(0, 0, -1);
    this.chassisBody.quaternion.vmult(fwd, fwd);
    const dot = v.x * fwd.x + v.z * fwd.z;
    return {
      speed: Math.hypot(v.x, v.z),
      forwardSign: dot >= -0.05 ? 1 : -1,
    };
  }
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
