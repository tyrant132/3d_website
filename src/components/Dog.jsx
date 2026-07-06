import {React,useEffect,useRef} from 'react'
import * as THREE from 'three'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls,useGLTF,useTexture,useAnimations } from '@react-three/drei'
import { normalMap } from 'three/src/nodes/display/NormalMapNode.js'
import { texture } from 'three/src/nodes/accessors/TextureNode.js'
import gsap from 'gsap';
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const Dog = () => {

  gsap.registerPlugin(useGSAP());
  gsap.registerPlugin(ScrollTrigger)
  const model = useGLTF("/models/dog.drc.glb")

  useThree(({camera,scene,gl})=>{
    console.log(camera.position);
    camera.position.z = 0.6;
    gl.toneMapping = THREE.ReinhardToneMapping,
    gl.outputColorSpace = THREE.SRGBColorSpace
  })

  const {actions} = useAnimations(model.animations,model.scene)

  useEffect(()=>{
    actions["Take 001"].play()
  },[actions])

  // const textures = useTexture({
  //   normalMap:"/dog_normals.jpg",
  //   sampleMatCap: "/matcap/mat-2.png"
  // },(texture)=>{
  //   texture.flipY = false;
  //   texture.colorSpace = THREE.SRGBColorSpace
  // })
  const [normalMap,sampleMatCap] = useTexture(["/dog_normals.jpg","/matcap/mat-8.png"]).map(texture=>{
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  })

  const [branchMap,branchNormalMap] = useTexture(["/models/branches_diffuse.jpg","/models/branches_normals.jpg"]).map(texture=>{
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  })
  
  const dogMaterial = new THREE.MeshMatcapMaterial({
    normalMap: normalMap,
    matcap:sampleMatCap
  })

  const branchMaterial = new THREE.MeshMatcapMaterial({
    normalMap:branchNormalMap,
    map:branchMap
  })
  

  // textures.normalMap.flipY = false
  // textures.sampleMatCap.colorSpace = THREE.SRGBColorSpace

  model.scene.traverse((child)=>{
    if(child.name.includes("DOG")){
      child.material = dogMaterial
    }
    else{
      child.material = branchMaterial
    }
  })

  const dogModel = useRef(model)

  useGSAP(() => {
    const tl = gsap.timeline({
      scrollTrigger:{
        trigger:"#section-1",
        endTrigger:"#section-3",
        start:"top top",
        end: "bottom bottom",
        markers: true,
        scrub:true
      }
    })
    tl
    .to(dogModel.current.scene.position,{
      z:"-=0.5",
      y:"+=0.25"
    })
    .to(dogModel.current.scene.rotation,{
      x: `+=${Math.PI/15}`
    })
    .to(dogModel.current.scene.rotation,{
      y:`-=${Math.PI}`
    },"third")
    .to(dogModel.current.scene.position,{
      x:"-=0.5",
      z:"+=0.6",
      y:"-=0.05"
    },"third")
  })
  return (
    <>
      <primitive object = {model.scene} position ={[0.25,-0.6,0]} rotation ={[0,Math.PI/3.9,0]}/>
      <directionalLight position = {[0,5,5]}color= {0xFFFFFF} intensity={10}/>
    </>
  )
}

export default Dog