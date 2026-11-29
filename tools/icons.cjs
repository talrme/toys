const sharp=require('sharp'),fs=require('node:fs');
(async()=>{for(const [name,size]of [['icon-32',32],['apple-touch-icon',180],['icon-192',192],['icon-512',512]])await sharp('assets/icon.svg').resize(size,size).png().toFile('assets/'+name+'.png');console.log('Rendered phone icons.');})().catch(error=>{console.error(error);process.exitCode=1;});
