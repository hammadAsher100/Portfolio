varying vec2 tex;
varying float alpha,bubble;
void main(){
 float d=length(tex);
 float rim=smoothstep(.22,.42,d)*(1.-smoothstep(.42,.5,d));
 float drop=1.-smoothstep(.09,.5,d);
 gl_FragColor=vec4(.57,.88,1.,alpha*mix(drop,rim+.08*drop,bubble));
}
