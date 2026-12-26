// The part of three.js that Bayan's simulations use, bundled as one classic script (window.THREE),
// because a sim runs in an iframe with sandbox="allow-scripts", where ES modules from the site would need CORS.
export { WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Group, Mesh, InstancedMesh, Object3D,
  SphereGeometry, CylinderGeometry, BoxGeometry, TorusGeometry, LatheGeometry, PlaneGeometry, CapsuleGeometry, ConeGeometry,
  ExtrudeGeometry, Shape, Path, TubeGeometry, CatmullRomCurve3, RingGeometry, CircleGeometry, BufferGeometry, BufferAttribute,
  Float32BufferAttribute, EdgesGeometry, IcosahedronGeometry,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, MeshLambertMaterial, ShadowMaterial, LineBasicMaterial, SpriteMaterial,
  LineSegments, Line, Sprite, Points, PointsMaterial,
  HemisphereLight, DirectionalLight, AmbientLight, PointLight, SpotLight,
  Color, Vector2, Vector3, Vector4, Quaternion, Euler, Matrix3, Matrix4, MathUtils, Box3, Sphere, Raycaster, Clock, Fog,
  PMREMGenerator, CanvasTexture, DataTexture, RepeatWrapping, ClampToEdgeWrapping, LinearFilter,
  ACESFilmicToneMapping, AgXToneMapping, NeutralToneMapping, NoToneMapping, SRGBColorSpace, LinearSRGBColorSpace,
  PCFSoftShadowMap, PCFShadowMap, VSMShadowMap, DoubleSide, BackSide, FrontSide, AdditiveBlending, NormalBlending, REVISION } from 'three';
export { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
export { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
