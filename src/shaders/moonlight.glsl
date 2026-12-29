// The surface, shaft pattern and suspended particles sample the same moving
// wave slopes. Project into the light cone once instead of marching a volume.
float swell(float x,float seconds){
 return sin(x*8.+seconds*.57)+.39*sin(x*17.-seconds*.81);
}
// Clip the bubble field to the same moving crest as the underwater image.
float waterlineAt(float x,float t){
 return mix(-.02,1.08,smoothstep(.13,.51,t))+.048*sin(9.*x+t*18.)+.014*sin(24.*x-t*28.);
}
float shaftCoord(vec2 p,float ratio,float seconds,float descent){
 float angle=(p.x-.72)*ratio/max(.25,1.33-p.y+.18*descent);
 return angle+.022*swell(angle,seconds)-.065*descent;
}
float shaftLight(float x,float seconds){
 float bands=.5+.5*sin(25.*x+1.6*swell(x,seconds)+.3*seconds);
 float streak=.5+.5*sin(84.*x-1.4*swell(x*1.6,seconds));
 return bands*bands*(.51+.49*streak*streak)/(1.+x*x*5.);
}
