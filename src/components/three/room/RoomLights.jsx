const RoomLights = () => {
  return (
    <>
      {/* Iluminacion ambiental */}
      <ambientLight intensity={0.3} />

      {/* Luz frontal suave */}
      <pointLight
        position={[0, 3, 4]}
        intensity={1.2}
        distance={10}
        decay={2}
      />

      {/*
        Relleno sobre el pizarron. Casi coincide con BoardLight (que es quien proyecta
        la sombra), asi que aca no se calcula un segundo shadow map.
      */}
      <spotLight
        position={[3.5, 4.5, -1]}
        intensity={8}
        distance={8}
        angle={0.45}
        penumbra={0.6}
        decay={2}
        color="#fff4df"
      />
    </>
  );
};

export default RoomLights;
