import {TextureSource} from 'three';

/**
 * Shader materials and cached scene objects keep the Texture identity.
 * WebGL2 immutable texStorage2D cannot expand from a tiny fallback to the
 * decoded image. Dispose against the OLD source first (Three looks it up
 * during that event), then create a new Source to force allocation/upload.
 */
export function installDecodedImage(texture,image){
 if(!image||!(image.width>0&&image.height>0))throw new Error('Decoded texture has invalid dimensions');
 const old=texture.image;
 if(!old||old.width!==image.width||old.height!==image.height){
  texture.dispose();
  texture.source=new TextureSource(image);
 }else{
  texture.image=image;
 }
 texture.needsUpdate=true;
}
