import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';

// A WebGL universe that complements the invitation. No remote image or API is required.
function randomGenerator(seed = 72819) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function paintEarth() {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const sea = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sea.addColorStop(0, '#123c77');
  sea.addColorStop(.45, '#146b9d');
  sea.addColorStop(1, '#06264d');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const rnd = randomGenerator(1704);
  for (let i = 0; i < 24000; i++) {
    const x = rnd() * canvas.width;
    const y = rnd() * canvas.height;
    ctx.fillStyle = rnd() > .5 ? '#78c9cf0b' : '#081d410c';
    ctx.fillRect(x, y, 1 + rnd() * 6, 1 + rnd() * 3);
  }
  const continents = [
    [[.03,.22],[.13,.14],[.22,.16],[.26,.23],[.29,.28],[.24,.37],[.21,.43],[.19,.51],[.13,.47],[.12,.38],[.07,.37]],
    [[.21,.47],[.25,.47],[.29,.54],[.31,.67],[.27,.84],[.23,.94],[.22,.82],[.19,.64]],
    [[.38,.20],[.45,.15],[.5,.17],[.53,.23],[.6,.18],[.71,.22],[.8,.20],[.9,.26],[.94,.38],[.89,.43],[.83,.4],[.75,.5],[.65,.46],[.57,.42],[.51,.5],[.47,.43],[.42,.36]],
    [[.44,.44],[.54,.43],[.59,.51],[.58,.64],[.54,.79],[.49,.83],[.46,.69],[.42,.52]],
    [[.82,.72],[.89,.67],[.95,.74],[.96,.85],[.85,.86]],
    [[.3,.1],[.35,.07],[.37,.16],[.35,.24],[.31,.22]],
  ];
  for (const polygon of continents) {
    ctx.beginPath();
    polygon.forEach(([x,y], index) => index ? ctx.lineTo(x * canvas.width, y * canvas.height) : ctx.moveTo(x * canvas.width, y * canvas.height));
    ctx.closePath();
    const land = ctx.createLinearGradient(0, 120, 800, 720);
    land.addColorStop(0, '#bca76a');
    land.addColorStop(.32, '#637c45');
    land.addColorStop(.68, '#789a57');
    land.addColorStop(1, '#b6a66b');
    ctx.fillStyle = land;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#d0b87988';
    ctx.stroke();
    ctx.save();
    ctx.clip();
    for (let k = 0; k < 9000; k++) {
      ctx.fillStyle = rnd() > .5 ? '#17432f30' : '#f5d39218';
      ctx.fillRect(rnd() * canvas.width, rnd() * canvas.height, rnd() * 10 + 2, rnd() * 4 + 1);
    }
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
function cloudsTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const rnd = randomGenerator(99234);
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * canvas.width, y = rnd() * canvas.height;
    const radius = 5 + rnd() * 27;
    const grad = ctx.createRadialGradient(x,y,0,x,y,radius);
    grad.addColorStop(0,'#ffffff8c');
    grad.addColorStop(1,'#ffffff00');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(x,y,radius,0,Math.PI*2); ctx.fill();
  }
  return new THREE.CanvasTexture(canvas);
}
function starField(count, spread, seed) {
  const rnd = randomGenerator(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const radius = spread * (.4 + rnd() * .6);
    const theta = rnd() * Math.PI * 2;
    const z = rnd() * 2 - 1;
    const r = Math.sqrt(1-z*z);
    positions[i*3]=radius*r*Math.cos(theta);
    positions[i*3+1]=radius*r*Math.sin(theta);
    positions[i*3+2]=radius*z;
    const color = new THREE.Color().setHSL(.56 + rnd()*.18, .14 + rnd()*.4, .65 + rnd()*.35);
    colors[i*3]=color.r;colors[i*3+1]=color.g;colors[i*3+2]=color.b;
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
  const mat=new THREE.PointsMaterial({size:.046,vertexColors:true,transparent:true,opacity:.95,depthWrite:false,sizeAttenuation:true});
  return new THREE.Points(geo,mat);
}
function spiralGalaxy(seed, size, color, count = 1800) {
  const rnd=randomGenerator(seed);
  const pos=new Float32Array(count*3), col=new Float32Array(count*3);
  const base=new THREE.Color(color);
  for(let i=0;i<count;i++) {
    const arm=i%4, radius=Math.pow(rnd(),.62)*size;
    const angle=arm*Math.PI/2+radius*2.6+(rnd()-.5)*(.3+radius*.18);
    const scatter=(rnd()-.5)*.08;
    pos[i*3]=Math.cos(angle)*radius+scatter;
    pos[i*3+1]=(rnd()-.5)*.08*(1+radius);
    pos[i*3+2]=Math.sin(angle)*radius+scatter;
    const tint=base.clone().lerp(new THREE.Color('#fff4d7'),Math.pow(1-radius/size,2)*.88);
    col[i*3]=tint.r;col[i*3+1]=tint.g;col[i*3+2]=tint.b;
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const obj=new THREE.Points(geo,new THREE.PointsMaterial({size:.037,vertexColors:true,transparent:true,opacity:.96,blending:THREE.AdditiveBlending,depthWrite:false}));
  return obj;
}

export default function Universe3D({ stage, onReady }) {
  const host=useRef(null);
  const three=useRef(null);
  useEffect(()=>{
    const node=host.current;
    if(!node || !window.WebGLRenderingContext) return;
    let renderer, observer, frame=0, active=true, resize=()=>{};
    const disposable=[];
    try{
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const lowPower = reduced || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4);
      renderer=new THREE.WebGLRenderer({antialias:window.devicePixelRatio<2,alpha:true,powerPreference:'high-performance'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,lowPower ? 1 : 1.5));
      renderer.setSize(node.clientWidth || window.innerWidth,node.clientHeight || window.innerHeight);
      renderer.setClearColor(0x000000,0);
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.15;
      renderer.domElement.setAttribute('aria-hidden','true');
      node.appendChild(renderer.domElement);
      const scene=new THREE.Scene();
      const camera=new THREE.PerspectiveCamera(48,(node.clientWidth||window.innerWidth)/(node.clientHeight||window.innerHeight),.1,260);
      camera.position.set(0,0,8.8);
      camera.userData.baseX=0;
      camera.rotation.z=-.018;
      const light=new THREE.DirectionalLight(0xfff0d0,3.8);light.position.set(-4,3,6);scene.add(light);
      const rim=new THREE.DirectionalLight(0x6cb9ff,2.5);rim.position.set(4,-1,-4);scene.add(rim);
      scene.add(new THREE.AmbientLight(0x304e82,1.2));
      const earthGroup=new THREE.Group();scene.add(earthGroup);
      const tex=paintEarth(),cloud=cloudsTexture();
      if(tex)disposable.push(tex);
      if(cloud)disposable.push(cloud);
      const geo=new THREE.SphereGeometry(1.78,lowPower ? 40 : 64,lowPower ? 28 : 48);
      const surface=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,map:tex||null,metalness:.04,roughness:.9}));
      earthGroup.add(surface);
      const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(1.84,lowPower ? 32 : 48,lowPower ? 24 : 32),new THREE.MeshBasicMaterial({color:0x53baff,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.BackSide}));
      earthGroup.add(atmosphere);
      const clouds=new THREE.Mesh(new THREE.SphereGeometry(1.80,lowPower ? 32 : 48,lowPower ? 24 : 32),new THREE.MeshStandardMaterial({map:cloud||null,transparent:true,opacity:.26,depthWrite:false}));
      earthGroup.add(clouds);
      const starFar=starField(lowPower?420:1300,90,12843);
      const starNear=starField(lowPower?150:560,25,4488);
      scene.add(starFar,starNear);
      const galaxyGroup=new THREE.Group();
      const galaxyA=spiralGalaxy(743,3.7,'#986aff',lowPower?800:2500);
      galaxyA.rotation.set(.7,.25,-.4);
      galaxyGroup.add(galaxyA);
      const galaxyB=spiralGalaxy(273,2.2,'#ff9dbc',lowPower?400:1100);
      galaxyB.position.set(5.1,-1.6,-3.5);
      galaxyB.rotation.set(-.4,.5,.3);
      galaxyGroup.add(galaxyB);
      const galaxyC=spiralGalaxy(348,1.7,'#88caff',lowPower?260:800);
      galaxyC.position.set(-5.4,2.1,-4.2);
      galaxyC.rotation.set(.1,.8,.25);
      galaxyGroup.add(galaxyC);
      galaxyGroup.position.set(0,0,-9);
      galaxyGroup.scale.setScalar(.5);
      galaxyGroup.visible=false;
      scene.add(galaxyGroup);
      const clock=new THREE.Clock();
      resize=()=>{
        const w=node.clientWidth||window.innerWidth,h=node.clientHeight||window.innerHeight;
        camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
      };
      if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(resize);observer.observe(node)}
      else window.addEventListener('resize',resize);
      const render=()=>{
        if(!active)return;
        frame=requestAnimationFrame(render);
        if(document.hidden)return;
        const t=clock.getElapsedTime();
        surface.rotation.y=t*.13;surface.rotation.z=.07;
        clouds.rotation.y=t*.16;
        earthGroup.rotation.z=Math.sin(t*.28)*.036;
        starNear.rotation.y=t*.0025;
        galaxyGroup.rotation.y=t*.018;
        galaxyGroup.rotation.z=t*.011;
        // The camera's animated baseX is owned by GSAP; subtle parallax is additive.
        camera.position.x=camera.userData.baseX+(reduced?0:Math.sin(t*.22)*.075);
        renderer.render(scene,camera);
      };
      three.current={camera,earthGroup,galaxyGroup,renderer};
      render();
      onReady?.();
      disposable.push(geo,surface.material,atmosphere.geometry,atmosphere.material,clouds.geometry,clouds.material);
      for(const points of [starFar,starNear,galaxyA,galaxyB,galaxyC])disposable.push(points.geometry,points.material);
    }catch(e){
      if(import.meta.env.DEV)console.warn('WebGL unavailable; using CSS universe fallback',e);
      if(renderer)renderer.dispose();
      if(renderer?.domElement?.parentNode===node)node.removeChild(renderer.domElement);
      three.current=null;
    }
    return ()=>{
      active=false;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize',resize);
      if(three.current){
        const {camera,earthGroup,galaxyGroup}=three.current;
        [camera.position,camera.rotation,camera.userData,earthGroup.position,earthGroup.scale,earthGroup.rotation,galaxyGroup.scale,galaxyGroup.rotation,galaxyGroup.position].forEach(target=>gsap.killTweensOf(target));
      }
      disposable.forEach(item=>item?.dispose?.());
      renderer?.dispose();
      if(renderer?.domElement?.parentNode===node)node.removeChild(renderer.domElement);
      three.current=null;
    };
  },[]);
  useEffect(()=>{
    const objects=three.current;
    if(!objects)return;
    const {camera,earthGroup,galaxyGroup}=objects;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const d=reduced?.01:1;
    const targets=[camera.position,camera.rotation,camera.userData,earthGroup.position,earthGroup.scale,earthGroup.rotation,galaxyGroup.scale,galaxyGroup.rotation];
    targets.forEach(target=>gsap.killTweensOf(target));
    const cinematic={ease:'power2.inOut',overwrite:'auto'};
    if(stage===0){
      // An establishing shot: ease toward the rotating planet as the curtains open.
      gsap.fromTo(camera.position,{z:10.2},{z:8.8,duration:2.1*d,...cinematic});
      gsap.fromTo(earthGroup.scale,{x:.83,y:.83,z:.83},{x:1,y:1,z:1,duration:2.2*d,...cinematic});
      gsap.to(camera.rotation,{z:.014,duration:2.3*d,...cinematic});
    } else if(stage===1){
      // Travel back from Earth into the 3D starfield while sweeping across the galaxy.
      galaxyGroup.visible=true;
      gsap.to(earthGroup.position,{x:-1.5,y:-.45,z:-2,duration:2.25*d,...cinematic});
      gsap.to(earthGroup.scale,{x:.16,y:.16,z:.16,duration:2.1*d,ease:'power3.inOut',overwrite:'auto'});
      gsap.to(galaxyGroup.scale,{x:1.5,y:1.5,z:1.5,duration:2.7*d,...cinematic});
      gsap.to(galaxyGroup.rotation,{z:.22,duration:2.7*d,...cinematic});
      gsap.to(camera.position,{y:.26,z:6.65,duration:2.65*d,...cinematic});
      gsap.to(camera.userData,{baseX:.52,duration:2.65*d,...cinematic});
      gsap.to(camera.rotation,{z:-.045,duration:2.65*d,...cinematic});
    } else if(stage===2){
      // Slow orbital reveal behind Ganesh Ji; keep the blessing readable and centered.
      galaxyGroup.visible=true;
      gsap.to(galaxyGroup.scale,{x:1.8,y:1.8,z:1.8,duration:2.6*d,ease:'sine.inOut',overwrite:'auto'});
      gsap.to(galaxyGroup.rotation,{z:.38,y:.15,duration:2.7*d,...cinematic});
      gsap.to(earthGroup.scale,{x:.04,y:.04,z:.04,duration:1.2*d,...cinematic});
      gsap.to(camera.position,{y:0,z:7.3,duration:2.4*d,...cinematic});
      gsap.to(camera.userData,{baseX:0,duration:2.4*d,...cinematic});
      gsap.to(camera.rotation,{z:0,duration:2.4*d,...cinematic});
    } else if(stage>=3){
      // The final push and golden flash bridge the universe to the invitation.
      gsap.to(galaxyGroup.scale,{x:2.35,y:2.35,z:2.35,duration:1.1*d,ease:'power2.in',overwrite:'auto'});
      gsap.to(camera.position,{z:5.8,duration:1.1*d,ease:'power2.in',overwrite:'auto'});
      gsap.to(camera.rotation,{z:.08,duration:1.1*d,...cinematic});
    }
    return()=>targets.forEach(target=>gsap.killTweensOf(target));
  },[stage]);
  return <div ref={host} className="universe-3d" aria-hidden="true"/>;
}
