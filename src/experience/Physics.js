import * as CANNON from 'cannon-es';

/**
 * cannon-es physics world featuring a tuned RaycastVehicle off-road buggy,
 * soft world boundary walls, dynamic knockable props (letters, crates, pins,
 * skill blocks, bouncy soccer ball), and snag-free wooden jump ramps.
 */
export class Physics {
  constructor(onImpact) {
    this.onImpact = onImpact;
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -18.5, 0),
    });
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.allowSleep = true;
    this.world.defaultContactMaterial.friction = 0.35;

    this.groundMaterial = new CANNON.Material('ground');
    this.wheelMaterial = new CANNON.Material('wheel');
    this.propMaterial = new CANNON.Material('prop');
    this.ballMaterial = new CANNON.Material('ball');

    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.wheelMaterial, this.groundMaterial, {
        friction: 0.42,
        restitution: 0.0,
        contactEquationStiffness: 1e4,
      })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.propMaterial, this.groundMaterial, {
        friction: 0.48,
        restitution: 0.22,
      })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.propMaterial, this.propMaterial, {
        friction: 0.4,
        restitution: 0.28,
      })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.ballMaterial, this.groundMaterial, {
        friction: 0.28,
        restitution: 0.72,
      })
    );

    this.dynamicBodies = [];
    this.flippedTimer = 0;

    this._buildGroundAndWalls();
    this._buildVehicle();
  }

  _buildGroundAndWalls() {
    // Use a thick Box instead of Plane: cannon-es world.rayTest ignores Plane shapes,
    // which otherwise prevents RaycastVehicle wheel suspension rays from ever hitting the floor.
    const groundBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Box(new CANNON.Vec3(82, 1, 82)),
      material: this.groundMaterial,
    });
    groundBody.position.set(0, -1, 0);
    groundBody.updateAABB();
    this.world.addBody(groundBody);

    // Soft invisible perimeter walls framing the painted hills so the buggy never falls off
    const bound = 53;
    const wallSpecs = [
      { pos: [0, 3, -bound], half: [bound + 2, 4, 1] },
      { pos: [0, 3, bound], half: [bound + 2, 4, 1] },
      { pos: [-bound, 3, 0], half: [1, 4, bound + 2] },
      { pos: [bound, 3, 0], half: [1, 4, bound + 2] },
    ];
    for (const w of wallSpecs) {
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
    // Low center of mass keeps the mini off-road truck playful & hard to flip
    this.chassisBody = new CANNON.Body({
      mass: 165,
      position: new CANNON.Vec3(0, 0.95, 22),
      linearDamping: 0.08,
      angularDamping: 0.46,
      allowSleep: false,
    });
    this.chassisBody.addShape(
      new CANNON.Box(new CANNON.Vec3(0.84, 0.36, 1.5)),
      new CANNON.Vec3(0, 0.08, 0)
    );
    this.chassisBody.addShape(
      new CANNON.Box(new CANNON.Vec3(0.72, 0.28, 0.62)),
      new CANNON.Vec3(0, 0.62, 0)
    );

    this.chassisBody.addEventListener('collide', (e) => {
      const impact = Math.abs(e.contact.getImpactVelocityAlongNormal());
      if (impact > 2.2) {
        this.onImpact?.(impact);
      }
    });

    // Axis convention matches BuggyVisual (forward = -Z, right = +X, up = +Y)
    this.vehicle = new CANNON.RaycastVehicle({
      chassisBody: this.chassisBody,
      indexRightAxis: 0,
      indexUpAxis: 1,
      indexForwardAxis: 2,
    });

    const wheelOptions = {
      radius: 0.44,
      directionLocal: new CANNON.Vec3(0, -1, 0),
      suspensionStiffness: 40,
      suspensionRestLength: 0.38,
      frictionSlip: 2.8,
      dampingRelaxation: 2.9,
      dampingCompression: 4.5,
      maxSuspensionForce: 100000,
      rollInfluence: 0.14,
      axleLocal: new CANNON.Vec3(1, 0, 0),
      chassisConnectionPointLocal: new CANNON.Vec3(),
      maxSuspensionTravel: 0.36,
      customSlidingRotationalSpeed: -24,
      useCustomSlidingRotationalSpeed: true,
    };

    const wheelPositions = [
      new CANNON.Vec3(-0.92, -0.05, -0.96), // 0: Front Left
      new CANNON.Vec3(0.92, -0.05, -0.96),  // 1: Front Right
      new CANNON.Vec3(-0.92, -0.05, 0.96),  // 2: Rear Left
      new CANNON.Vec3(0.92, -0.05, 0.96),   // 3: Rear Right
    ];

    for (const wp of wheelPositions) {
      this.vehicle.addWheel({
        ...wheelOptions,
        chassisConnectionPointLocal: wp,
      });
    }

    this.vehicle.addToWorld(this.world);
  }

  addStaticBox({ halfExtents, position, rotationY = 0 }) {
    const body = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Box(new CANNON.Vec3(halfExtents.x, halfExtents.y, halfExtents.z)),
      material: this.groundMaterial,
    });
    body.position.set(position.x, position.y, position.z);
    if (rotationY) body.quaternion.setFromEuler(0, rotationY, 0);
    body.updateAABB();
    this.world.addBody(body);
    return body;
  }

  addRamp({ halfExtents, position, quaternion }) {
    const body = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Box(new CANNON.Vec3(halfExtents.x, halfExtents.y, halfExtents.z)),
      material: this.groundMaterial,
    });
    body.position.set(position.x, position.y, position.z);
    body.quaternion.set(quaternion.x, quaternion.y, quaternion.z, quaternion.w);
    body.updateAABB();
    this.world.addBody(body);
    return body;
  }

  addDynamicBox(mesh, { halfExtents, position, mass = 1.2, sleep = false }) {
    const body = new CANNON.Body({
      mass,
      shape: new CANNON.Box(new CANNON.Vec3(halfExtents.x, halfExtents.y, halfExtents.z)),
      position: new CANNON.Vec3(position.x, position.y, position.z),
      material: this.propMaterial,
      linearDamping: 0.14,
      angularDamping: 0.24,
      sleepSpeedLimit: 0.18,
      sleepTimeLimit: 0.45,
    });
    body.updateAABB();
    if (sleep) body.sleep();
    this.world.addBody(body);
    const entry = { mesh, body };
    this.dynamicBodies.push(entry);
    return entry;
  }

  addDynamicCylinder(mesh, { radius, height, position, mass = 0.8 }) {
    const body = new CANNON.Body({
      mass,
      shape: new CANNON.Cylinder(radius * 0.82, radius, height, 8),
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
    const entry = { mesh, body };
    this.dynamicBodies.push(entry);
    return entry;
  }

  addDynamicSphere(mesh, { radius, position, mass = 2.0 }) {
    const body = new CANNON.Body({
      mass,
      shape: new CANNON.Sphere(radius),
      position: new CANNON.Vec3(position.x, position.y, position.z),
      material: this.ballMaterial,
      linearDamping: 0.2,
      angularDamping: 0.2,
    });
    body.updateAABB();
    this.world.addBody(body);
    const entry = { mesh, body };
    this.dynamicBodies.push(entry);
    return entry;
  }

  applyControls(inputState) {
    const maxForce = inputState.boost ? 940 : 620;
    const maxSpeed = inputState.boost ? 25 : 16.5;
    const speed = this.chassisBody.velocity.length();

    // Gently taper engine force near top speed for crisp arcade control
    let force = inputState.throttle * maxForce;
    if (speed > maxSpeed && Math.abs(inputState.throttle) > 0) {
      force *= 0.2;
    }

    // All-wheel drive makes dirt jumps and climbing ramps effortless
    this.vehicle.applyEngineForce(force * 0.85, 0);
    this.vehicle.applyEngineForce(force * 0.85, 1);
    this.vehicle.applyEngineForce(force, 2);
    this.vehicle.applyEngineForce(force, 3);

    // Steering tightens slightly at high speed so handling stays super friendly
    const steerLimit = THREE_CLAMP(0.56 - speed * 0.012, 0.3, 0.56);
    const steerVal = inputState.steer * steerLimit;
    this.vehicle.setSteeringValue(steerVal, 0);
    this.vehicle.setSteeringValue(steerVal, 1);

    // Soft braking / playful rear drift
    const brakeFront = inputState.brake ? 24 : 0;
    const brakeRear = inputState.brake ? 46 : 0;
    this.vehicle.setBrake(brakeFront, 0);
    this.vehicle.setBrake(brakeFront, 1);
    this.vehicle.setBrake(brakeRear, 2);
    this.vehicle.setBrake(brakeRear, 3);
  }

  boostPulse(magnitude = 14) {
    const fwd = new CANNON.Vec3(0, 0, -1);
    this.chassisBody.quaternion.vmult(fwd, fwd);
    this.chassisBody.velocity.x += fwd.x * magnitude;
    this.chassisBody.velocity.z += fwd.z * magnitude;
    this.chassisBody.velocity.y += 2.2;
  }

  teleport(x, z, rotY = 0) {
    this.chassisBody.position.set(x, 1.45, z);
    this.chassisBody.quaternion.setFromEuler(0, rotY, 0);
    this.chassisBody.velocity.set(0, 0, 0);
    this.chassisBody.angularVelocity.set(0, 0, 0);
    this.flippedTimer = 0;
  }

  uprightInPlace() {
    const p = this.chassisBody.position;
    const fwd = new CANNON.Vec3(0, 0, -1);
    this.chassisBody.quaternion.vmult(fwd, fwd);
    const yaw = Math.atan2(-fwd.x, -fwd.z);
    this.teleport(p.x, p.z, yaw);
  }

  step(dt) {
    this.world.step(1 / 60, dt, 4);

    // Auto-upright if buggy lands upside down for > 0.9s
    const up = new CANNON.Vec3(0, 1, 0);
    this.chassisBody.quaternion.vmult(up, up);
    if (up.y < 0.25 && this.chassisBody.velocity.length() < 3.5) {
      this.flippedTimer += dt;
      if (this.flippedTimer > 0.9) this.uprightInPlace();
    } else {
      this.flippedTimer = 0;
    }

    // Update wheel world transforms & sync dynamic prop meshes
    const wheelTransforms = [];
    for (let i = 0; i < this.vehicle.wheelInfos.length; i++) {
      this.vehicle.updateWheelTransform(i);
      const wt = this.vehicle.wheelInfos[i].worldTransform;
      wheelTransforms.push({
        position: wt.position,
        quaternion: wt.quaternion,
      });
    }

    for (const item of this.dynamicBodies) {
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

function THREE_CLAMP(val, min, max) {
  return Math.max(min, Math.min(max, val));
}
