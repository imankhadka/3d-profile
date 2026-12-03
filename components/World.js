import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { profile } from "../data/profile";
import { Box, Bike, Bookshelf, Mailbox, Tree } from "./Models";
import { play } from "./sound";

const trees = [
  [-20, -18], [-12, -19], [-5, -17], [6, -18], [13, -19], [20, -16],
  [-21, 7], [21, 7], [-20, 20], [-2, 20], [3, 18], [20, 20], [0, 8],
];

// A floating name tag
function Label({ position, color, children }) {
  return (
    <Html position={position} center distanceFactor={14} zIndexRange={[5, 0]}>
      <div className="pointer-events-none whitespace-nowrap rounded-lg border-2 border-white px-3 py-1 font-bold text-white" style={{ background: color }}>
        {children}
      </div>
    </Html>
  );
}

function Signboard() {
  return (
    <group position={[0, 0, -1.5]}>
      <Box size={[0.2, 1.6, 0.2]} color="#78350f" position={[-1.3, 0.8, 0]} />
      <Box size={[0.2, 1.6, 0.2]} color="#78350f" position={[1.3, 0.8, 0]} />
      <Box size={[3.4, 1.5, 0.2]} color="#d97706" position={[0, 2, 0]} />
      <Label position={[0, 2, 0.2]} color="#78350f">
        {profile.name} · {profile.title}
      </Label>
    </group>
  );
}

function FootballPitch() {
  return (
    <group>
      <mesh position={[0, 0.45, 0]} castShadow onClick={() => play.kick()}>
        <icosahedronGeometry args={[0.45, 1]} />
        <meshStandardMaterial color="white" flatShading />
      </mesh>
      <Box size={[10, 0.04, 7]} color="#16a34a" position={[0, 0.02, 0]} />
      <Box size={[0.12, 0.02, 7]} color="white" position={[0, 0.05, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[1.1, 1.22, 32]} />
        <meshStandardMaterial color="white" />
      </mesh>
      {[-5, 5].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Box size={[0.15, 1.5, 0.15]} color="white" position={[0, 0.75, -1.2]} />
          <Box size={[0.15, 1.5, 0.15]} color="white" position={[0, 0.75, 1.2]} />
          <Box size={[0.15, 0.15, 2.55]} color="white" position={[0, 1.5, 0]} />
        </group>
      ))}
    </group>
  );
}

function AnimeCorner() {
  return (
    <group>
      <group position={[0, 0, -2]}>
        <Bookshelf />
      </group>
      {[
        [-3, "#ec4899", "アニメ"],
        [3, "#8b5cf6", "マンガ"],
      ].map(([x, color, word]) => (
        <group key={word} position={[x, 0, -1]}>
          <Box size={[0.15, 1.2, 0.15]} color="#374151" position={[0, 0.6, 0]} />
          <Box size={[1.4, 1.8, 0.12]} color={color} position={[0, 2, 0]} />
          <Label position={[0, 2, 0.15]} color="#111827">{word}</Label>
        </group>
      ))}
    </group>
  );
}

// A bike driving around an oval road
function RoadTrack() {
  const bike = useRef();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.8;
    bike.current.position.set(Math.cos(t) * 3.75, 0, Math.sin(t) * 2.6);
    bike.current.rotation.y = Math.atan2(-Math.cos(t) * 2.6, -Math.sin(t) * 3.75);
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} scale={[1, 0.7, 1]} receiveShadow>
        <ringGeometry args={[3, 4.5, 40]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      <group ref={bike}>
        <Bike />
      </group>
    </group>
  );
}

const decorations = {
  about: <Signboard />,
  football: <FootballPitch />,
  anime: <AnimeCorner />,
  riding: <RoadTrack />,
  contact: <Mailbox />,
};

// sky, lights and ground, used by every level
export function Scenery() {
  return (
    <>
      <color attach="background" args={["#7dd3fc"]} />
      <fog attach="fog" args={["#7dd3fc", 30, 60]} />
      <ambientLight intensity={0.8} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#86efac" />
      </mesh>
    </>
  );
}

export default function World() {
  return (
    <>
      {profile.zones.map((zone) => (
        <group key={zone.id} position={[zone.position[0], 0, zone.position[1]]}>
          {decorations[zone.id]}
          <Label position={[0, 4, 0]} color={zone.color}>{zone.label}</Label>
        </group>
      ))}

      {trees.map(([x, z]) => (
        <Tree key={`${x},${z}`} position={[x, 0, z]} />
      ))}
    </>
  );
}
