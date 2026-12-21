"use client";
import {useState} from 'react';
import Image from 'next/image';
export function ListingGallery({images,title}:{images:string[];title:string}){const [selected,setSelected]=useState(0);return <><div className="detail-main-image"><Image unoptimized fill priority src={images[selected]} alt={`${title}, photo ${selected+1}`} sizes="(max-width:800px) 100vw,60vw"/></div>{images.length>1&&<div className="gallery-thumbnails">{images.map((src,i)=><button aria-label={`View photo ${i+1}`} aria-pressed={i===selected} key={`${src}-${i}`} onClick={()=>setSelected(i)}><Image unoptimized src={src} width={80} height={70} alt=""/></button>)}</div>}</>}
