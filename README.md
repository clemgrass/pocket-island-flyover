# Pocket Island Flyover

**Un juego 3D de aviones y globos que cabe entero en un código QR.** Lo escaneas y juegas: la isla, el avión, los globos y el motor gráfico viajan adentro del QR. Cada escaneo genera una isla nueva.

[English version](README.en.md)

<p align="center"><img src="qr.png" alt="El QR del juego: escanéalo con la cámara del teléfono" width="320"></p>

**Escanéalo con la cámara del teléfono.** En el PC: **[▶ Jugar en el navegador (WASD)][jugar]**. También está en [itch.io](https://cgrassdev.itch.io/pocket-island-flyover).

El enlace del PC es el mismo link del QR. El sitio solo, sin nada después del `#`, queda en blanco: el juego es el link.

## Cómo se juega

- **Teléfono:** sostenlo como te acomode y toca la pantalla. Esa posición es el centro. Inclínalo como un volante para girar y hacia adelante o atrás para bajar o subir.
- **PC:** clic para despegar; A y D giran, W baja la nariz, S la sube.
- Vuela tranquilo por la isla y revienta los 8 globos. Inclinando fuerte, el avión hace toneles y loops; al soltar, se endereza solo.

<p align="center"><img src="docs/media/globo.gif" alt="El avión se acerca a un globo sobre la costa y lo revienta: el contador pasa a 1/8" width="800"></p>
<p align="center">
  <img src="docs/media/tonel.gif" alt="El avión da un tonel sobre el mar, con la isla al fondo, y se endereza solo" width="49%">
  <img src="docs/media/loop.gif" alt="El avión hace un loop: pasa de espaldas con el mar arriba y baja hacia la isla" width="49%">
</p>

## Cuánto pesa

| | |
|---|---|
| **El juego, al jugarlo** | **4.526 bytes** de JavaScript y WebGL, una vez descomprimido en el navegador. |
| **El juego, en el QR** | **2.371 bytes** comprimidos, que viajan con su descompresor en un link de 3.941 caracteres: **el 96 % de un QR versión 40**, el más grande que existe. |
| **El lector** | **393 bytes**: la única página del sitio. No trae nada del juego; solo ejecuta lo que viene en el link. |

## Todo lo demás está en este QR

Esta es la página entera que sirve el sitio. No trae nada del juego: ni gráficos, ni sonidos, ni ayudas.

```html
<!doctype html><meta http-equiv=content-security-policy content="default-src 'none';script-src 'sha256-t3TUMxpEMuqRqOUmI3RKeEoz3dU7K0F3nX80fu6POOY=' 'sha256-EJlxjI9d8laljxxZXuc6WOKB8dZEcxw1CEEz5MNaDfI=' 'sha256-wjYJXuEc2cIX7wMrseJKeo/BAe8udbtMLOY42pRQpNU='"><body><script>s=document.createElement("script");s.text=unescape(location.hash.slice(1)).split("#")[0];document.body.append(s)</script>
```

Toma lo que viene después del `#` del link y lo ejecuta. Nada más.

**Pruebas de que no hay trampa:**
- **El servidor nunca ve el juego:** lo que va después del `#` no se envía al pedir la página.
- **Una sola petición:** la del lector (más el favicon que el navegador pide solo, que da 404). Después no hay ninguna conexión más (se ve en la pestaña de red de las herramientas de desarrollo).
- **El navegador lo garantiza:** la política de seguridad (CSP) del lector prohíbe cualquier conexión (`default-src 'none'`) y solo deja correr código cuya huella SHA-256 esté en la lista. Así el dominio solo ejecuta las versiones oficiales: un link alterado no corre.
- **Cualquiera puede leer el QR** con una app que muestre el texto y ver el juego entero en el link.

## Cómo cabe

1. **El juego** (WebGL, 4.526 bytes minificados) se comprime con deflate.
2. **Los bytes comprimidos** se escriben con los 44 caracteres del modo alfanumérico del QR (`0-9 A-Z espacio $*+-./:`), que guarda cada carácter en 5,5 bits en vez de 8: cada 2 bytes ocupan 3 caracteres, casi sin relleno. qrencode mezcla los modos: el código va en modo byte y los datos, en alfanumérico.
3. **Un descompresor mínimo** viaja adelante, en el mismo link: decodifica los caracteres, descomprime con `DecompressionStream` del navegador y ejecuta el juego. La CSP lleva dos huellas por versión: la del paquete y la del juego descomprimido.
4. **La isla no viaja:** sale de una semilla al azar. Terreno por ruido en cinco octavas, una montaña nevada y una malla que se estira hasta el horizonte.

La cámara del iPhone corta los links de más de 4.096 caracteres, así que el build revisa también eso.

## Homenaje

El juego está inspirado directamente en **Island Flyover**, la modalidad de vuelo de *Wii Sports Resort* (Nintendo), donde se vuela sobre una isla y se revientan globos. Lo que más me gustaba es que volar se sentía bien. Esta es mi versión, hecha con la restricción de caber en un QR. La isla, el estilo y el código son propios; no usa imágenes, sonidos, logos ni personajes de ese juego, y no tiene relación con Nintendo.

## Desarrollo

```
npm ci                 # instala terser 5.51.4, la única dependencia (solo para el build)
npm test               # los 43 tests de la lógica pura (node --test)
npm run construir      # arma el QR, mide las dos cifras y falla si no cabe
```

Necesita Node, `qrencode` y `zbarimg`. El código del juego está en `src/`, el build en `herramientas/` y el lector publicado en `sitio/`. Cómo se trabaja está en [AGENTS.md](AGENTS.md); el avance, en [AVANCE.md](AVANCE.md).

## Estado

**v1.0.0.** El QR y el link de esta versión están en [Releases](https://github.com/clemgrass/pocket-island-flyover/releases).

## Créditos y licencia

- **Clemente Grass Briones** ([clemgrass](https://github.com/clemgrass)): diseño y programación.

No hay imágenes, audio ni fuentes de terceros: todo se dibuja con código.

El código y la documentación se escribieron junto con Claude (programación en pareja con IA) y los revisó el autor. No hay arte ni audio generados con IA.

**Código:** [MIT](LICENSE).

[jugar]: https://pif.clemgrass.workers.dev/#for(a=%220123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ%20$*+-./:%22,d=%22JZKBY1G2TTG2IU5QWEWK0-B4AEIPIXLB4HGQ6NUI5S*25JGGG3E%20/5/Q8CEQWCM%202JAT7QPXSB84QJ36LG$UI38ROOI30XTS+BO599V6AF31XHT3W99.VC7TQH69Z1/6EBY6JK5-8HS1MZ:FAPG4KBEHPAM529B947*P1NTOK:D%20-6IK3C69S.R8P9B923S0-V8E+A27ICLUY75+CTK8KM3L/8BS*KTIIMT8Y5U-*VQFARR2BQ0POP4$F*QV+I2/KX%20*BE8897Q0T88JGE.R5CK9%20LFWR70VQVVB2QBDI+29MUOW3LO4LOTE$6V4UXJTR*V5-QSRG59-1L79CK5J8K06AUDNN/9MQJ6X9N2NM-AM.W0AEEQIBIB%20G4LRQTGD.RMFD13W340EYFR7TFAYK$C4%20TBOBP4OQN9P8.G1$CYGA5UF0PKZ$C*DG34GO3U+DONF1:*T2SCN.RL.2G%203NR0.7BA*523J-NNSPPGH3V5P*GBD41YST254-7JBSXS0IM6JYW9RATT+H$B83:8S%20I0XO+TID00%204GWM17OTH7F6$BW3JPTGOUJ$PQA0JX412:4SEU-/N%20.SY0THVOL7FM7B59G$GUKUJ/H9AYJHD9Q03W7FKNK23PV/N$XTJMC$LES*WV4NDOM/F2ORNJCFA4KYFESYE9:6TOFL:QZ6AVN17PM6:SJ3L7F92RO-IGJ38I8IOJDP5232L.AFZ0EC26:XOBEOZWPTFL0H3BCFQEULAUAFFH54C+OU+V$+UMPQ2ZE1UIB.C.TX7J3HAFADJODX5F08NR879VCPX+LF7PP0T:3GNTH3IBFNKTJJFDE26MC%205:G7Y*L98VBJ4UXJ/PMC/W$WJJ-1/YKD-7G79%2037*U34+V$B8$1J+ZVUV6I/0*U8QEUT.C4CC$ZVO+RJK8E1K%20JCYR1TLLG:R$ZM.VLYEENY4BTTT0I$75.T3MDEJ/25.AWC0DY90MMWJT7RTZ+VA-A7BJH.5QCVX77/K8NJM.9UN7G44CX-RY$Q.54FW93XKQ2370DV8HSSOM55W83X8CXJ6.WE6RT$R7QL9GG8IE38YXY3K32JP6S10RAS33Y0+BID3O-Y6ZMN+TD2KNKDOFWGRPTVVXZFGU/2ART421H6AZ/70ES53IKM0N*B7TR3IPB*MH:0ZFS-HXQ-5%202VH/HYFEO0CLSH515+5J+9M/MF.*7F7W.T2J241/FL85.C8QQ2/KTDD16-LRB2G*3EVX2%2039.QHCTE-LK-MALE6NM99U5$1IDGA%20D7S1OHTW$UDCAMD7BKT*V3Q92PEGML27.SDXLS%20VQ77AQUE-6L+2PVNJ58ZWQ$5VGO8442TGM5OSOPXVSK$OB*C9$.010GN5H%20XUZOBWJ3L+IZ0B+*4O-PSI3K*KR7CR+H+.H$G8M$7ON7GOS:RVVY1HH8IL33SXH*FFTPW1U2-BTX4AP4YUQTD0ANF$21IKA/VQP/KA19-7LX1MCC4ZG0+3JR:3Y.2JQP+WH+*JUS78ER0S9L+9LRT0S3FCHXBFCCP7X5IM4ZPPXYWW3SVQ4P.BCDPIK257A:PSBRN.+36L02CBFJ30B66XRO8EJ%20JQZ9+A4Y4GE5KHDPDI3V$BMX9/YBQ$KJZJ/G1TXKPOJQ.BC0T+JR:E35UFG76E*U%205PLW3DJ23.LB2TU$PX7I.8O6BVEAVWU9:Y3E:HZ9QI4VE3LKI17IAX329V6E.2ELFLBPUFG.C6CHDMYU%20*1:ZAW95DWNY50FC74BP%20W8GQTWEDO7OAESDOK-ZP%20ORSOC0EF645Z$ESHQ5F6XOX3PHWX6SUN:FTF77NFVY-7N8KO$MR$4HHN%20-5V-6A163+3+3SRJJ/UKEKFFZRO7DEVUL9T:8RR3IRCPQU3:GVB82:IGDTKJ/O1%20WNVXH%20NEN61Z378H3MP2778:P+BP/.EYAF/JR1NB7SI1P662T3X87*A2%20Q.DD:WAKUU-J6/IP8:UOXX5VQPRHU/VNNWO6L0WG:DFM8G:AIA4WUZA10J4CJM-DW3V3%20T6-5O%20IX50HW6-SF$LO%20$L$Z2N5XTX48*2Z/P5B5NK5WBSN4OE.GQLU1JICOCZ25AU5K-N+Z4Z+4L3RRQED48SZFO%207C*OO/T.2PBO36F33/QX$8.9ARE5G9RU9WNFJCGFEMA4JOLMWZ.1Y33*FNN7SL7P*NAT8M33BU7NSUS7SHBNR+1WZ9Q9$MMHSLP3VVMC/LQ6BFLA:AUK8D.88E6V2FH$02DIMM9O-*VT7GIYKPXR55ROWL3/92QRNHLWO5-X9MQB:945+BQYUA+R4VN69C%2080EE2RST8K4BZC%20YT:R0QXQH*O*SHB*JCJIVRR4AD/+TWW5QHBSJDU0DL6OU0IO4UVVFT*F9L91LW:LBBZK013+W90/V4WH%20YC4IL-/B./90$PK60INNOZEVJ3C-BTRL-:A+ODP3OYW0V.3JY009X/0M1:UH1XGTFE1B+2C*ZIJ5ORQUN:C8O4KLIA934X9E2U*HDPKD5ZW*STY35976IPU$9V./W+37V70.RJDIG7Z9TQI6HEX+7Z5GTNP1IRIC8STDR+LYWBY/IY:OJT1UPKZV19/6$*GS0QGYXL%200DM7ZSXF2N17P%20FAZFVXEM3E2FYWYU0X-W3FN*ID-/356RLEV24U61HDOSQ$TBWTHDGCCAB+7-US:RFW:MJ4PVBCYZ7BNHR:I3*DE83G%201A+S1QPDAX4I511PFCJ2PF$ZEI%20H%20DN:8UZ7D3Y2V3V+WAOMQ2NHWOCMQJFCA171U1IHX8LWPKUD%205AY9XN%20VEMTBIXA+S+R1O+T0CT62A:QN-DTYD2EIHX.9ED8JFQRUUKVSFM3/+4AYUE21..2E+I-0F5XTBV8E14MOWK6D$-0*18LFFS41KC0J1N0HGP*5O2U/CEQE1VSLDNSCVGQ.UDJBCL7F1V$+N08ARNMXQV4JX5+GDC4-V3TSBOZNA4BORBS:UHMRHPDYLPT-WUEVXVGC50RW0-XS86FI*IL-UA/S:RG%20VJQORK4W0PD3HWFJ5U8XLMK%20KH$MDY.P+$KFL0I$E33FLKO.N7$UECIM$FVN2LR%20G-USNRL:+EG5CPUA*QR2CTAST2LGJVE9ZEE+I3*E3FQBB3748UKUQ$TK$17LFD-I/XS*KE*WI/VROYOW7K324JYNYPRT0EOYPS*TZ/U*8V:59*9SVNRG:8TE3F2MRHE.H2KC3411WU68AN59VOBFO6LJYO9ZTCJIE4T/69%20$3Z471VITMI%20MQI$7DQLV/N42J/K25VVEYIPL8X9AH:AWOFHHPA0W+G7J%20BA89F5E.MO7$DTEUE%20KU15WFG+DQACV2BX-.R0:5-3844H.QHM38.EXRVG*AR9:T1042B8D*FP:F+U4/4UZWDMJ17YVPUR*SSD0TS6XZF2ZNE*8V/%207SAQJ+GQ%2074:V6MWNUJ-:WTJO3QD+FS.5OL+NY-D9NIYRKOIIVLNMTAS$BV$UP0QZJ9UNDW2PL.CBR7/*2L8C1KK-3C-4WOG74:9.9NC+CHKT$DT7OFNF3M$7L2TUQSX6UE5P$*GBF6-Y0%22,b=%5B%5D,f=i=%3Ea.indexOf(d%5Bi%5D),i=0;d%5Bi%5D;i+=3)n=f(i)+f(i+1)*44+f(i+2)*1936,b.push(n%3E%3E8,n%26255);b.length=2371;new%20Response(new%20Response(new%20Uint8Array(b)).body.pipeThrough(new%20DecompressionStream(%22deflate-raw%22))).text().then(t=%3E(s=document.createElement(%22script%22),s.text=t,document.body.append(s)))
