# Pocket Island Flyover

**A 3D game about planes and balloons that fits entirely inside a QR code.** Scan it and play: the island, the plane, the balloons and the graphics engine all travel inside the QR. Every scan generates a new island.

[Versión en español](README.md)

<p align="center"><img src="qr.png" alt="The game's QR code: scan it with your phone's camera" width="320"></p>

**Scan it with your phone's camera.** On a computer: **[▶ Play in your browser (WASD)][play]**. It's also on [itch.io](https://cgrassdev.itch.io/pocket-island-flyover).

The desktop link is the QR's own link. The site alone, with nothing after the `#`, is blank: the game is the link.

## How to play

- **Phone:** hold it however feels comfortable and tap the screen. That position becomes the center. Tilt it like a steering wheel to turn, and forward or back to dive or climb.
- **PC:** click to take off; A and D turn, W lowers the nose, S raises it.
- Fly around the island at your own pace and pop the 8 balloons. Tilt hard and the plane does barrel rolls and loops; let go and it levels itself.

<p align="center"><img src="docs/media/globo.gif" alt="The plane flies up to a balloon over the coast and pops it: the counter goes to 1/8" width="800"></p>
<p align="center">
  <img src="docs/media/tonel.gif" alt="The plane does a barrel roll over the sea, with the island behind, and levels itself" width="49%">
  <img src="docs/media/loop.gif" alt="The plane loops: upside down with the sea above, then down toward the island" width="49%">
</p>

## How much it weighs

| | |
|---|---|
| **The game, while you play** | **4,526 bytes** of JavaScript and WebGL, once decompressed in the browser. |
| **The game, in the QR** | **2,371 bytes** compressed, traveling with their decompressor in a 3,941-character link: **96% of a version 40 QR code**, the largest there is. |
| **The reader** | **393 bytes**: the site's only page. It brings nothing of the game; it just runs what comes in the link. |

## Everything else is in this QR

This is the entire page the site serves. It brings nothing of the game: no graphics, no sounds, no helpers.

```html
<!doctype html><meta http-equiv=content-security-policy content="default-src 'none';script-src 'sha256-t3TUMxpEMuqRqOUmI3RKeEoz3dU7K0F3nX80fu6POOY=' 'sha256-EJlxjI9d8laljxxZXuc6WOKB8dZEcxw1CEEz5MNaDfI=' 'sha256-wjYJXuEc2cIX7wMrseJKeo/BAe8udbtMLOY42pRQpNU='"><body><script>s=document.createElement("script");s.text=unescape(location.hash.slice(1)).split("#")[0];document.body.append(s)</script>
```

It takes whatever comes after the link's `#` and runs it. Nothing else.

**Proof there's no trick:**
- **The server never sees the game:** what comes after the `#` is not sent when the page is requested.
- **A single request:** the reader's (plus the favicon the browser asks for on its own, which gets a 404). After that there are no more connections (check the network tab of the developer tools).
- **The browser guarantees it:** the reader's security policy (CSP) forbids any connection (`default-src 'none'`) and only runs code whose SHA-256 fingerprint is on the list. So the domain only runs official versions: a tampered link doesn't run.
- **Anyone can read the QR** with an app that shows its text and see the whole game in the link.

## How it fits

1. **The game** (WebGL, 4,526 minified bytes) is compressed with deflate.
2. **The compressed bytes** are written with the 44 characters of the QR's alphanumeric mode (`0-9 A-Z space $*+-./:`), which stores each character in 5.5 bits instead of 8: every 2 bytes take 3 characters, with almost no padding. qrencode mixes modes: the code goes in byte mode and the data in alphanumeric.
3. **A tiny decompressor** travels in front, in the same link: it decodes the characters, decompresses with the browser's `DecompressionStream` and runs the game. The CSP holds two fingerprints per version: the package's and the decompressed game's.
4. **The island doesn't travel:** it comes from a random seed. Five-octave noise terrain, a snowy mountain and a mesh that stretches to the horizon.

The iPhone camera cuts links longer than 4,096 characters, so the build checks that too.

## Tribute

The game is directly inspired by **Island Flyover**, the flying mode in *Wii Sports Resort* (Nintendo), where you fly over an island and pop balloons. What I loved most was that flying felt good. This is my take, built under the constraint of fitting in a QR code. The island, the style and the code are my own; it uses no images, sounds, logos or characters from that game, and it is not affiliated with Nintendo.

## Development

```
npm ci                 # installs terser 5.51.4, the only dependency (build only)
npm test               # the 43 tests for the pure logic (node --test)
npm run construir      # builds the QR, measures the two numbers and fails if it doesn't fit
```

Requires Node, `qrencode` and `zbarimg`. The game code is in `src/`, the build in `herramientas/` and the published reader in `sitio/`. How the project is worked on is in [AGENTS.md](AGENTS.md) (Spanish); progress is in [AVANCE.md](AVANCE.md).

## Status

**v1.0.0.** This version's QR and link are in [Releases](https://github.com/clemgrass/pocket-island-flyover/releases).

## Credits and license

- **Clemente Grass Briones** ([clemgrass](https://github.com/clemgrass)): design and programming.

There are no third-party images, audio or fonts: everything is drawn with code.

Code and docs were written together with Claude (AI pair programming) and reviewed by the author. There is no AI-generated art or audio.

**Code:** [MIT](LICENSE).

[play]: https://pif.clemgrass.workers.dev/#for(a=%220123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ%20$*+-./:%22,d=%22JZKBY1G2TTG2IU5QWEWK0-B4AEIPIXLB4HGQ6NUI5S*25JGGG3E%20/5/Q8CEQWCM%202JAT7QPXSB84QJ36LG$UI38ROOI30XTS+BO599V6AF31XHT3W99.VC7TQH69Z1/6EBY6JK5-8HS1MZ:FAPG4KBEHPAM529B947*P1NTOK:D%20-6IK3C69S.R8P9B923S0-V8E+A27ICLUY75+CTK8KM3L/8BS*KTIIMT8Y5U-*VQFARR2BQ0POP4$F*QV+I2/KX%20*BE8897Q0T88JGE.R5CK9%20LFWR70VQVVB2QBDI+29MUOW3LO4LOTE$6V4UXJTR*V5-QSRG59-1L79CK5J8K06AUDNN/9MQJ6X9N2NM-AM.W0AEEQIBIB%20G4LRQTGD.RMFD13W340EYFR7TFAYK$C4%20TBOBP4OQN9P8.G1$CYGA5UF0PKZ$C*DG34GO3U+DONF1:*T2SCN.RL.2G%203NR0.7BA*523J-NNSPPGH3V5P*GBD41YST254-7JBSXS0IM6JYW9RATT+H$B83:8S%20I0XO+TID00%204GWM17OTH7F6$BW3JPTGOUJ$PQA0JX412:4SEU-/N%20.SY0THVOL7FM7B59G$GUKUJ/H9AYJHD9Q03W7FKNK23PV/N$XTJMC$LES*WV4NDOM/F2ORNJCFA4KYFESYE9:6TOFL:QZ6AVN17PM6:SJ3L7F92RO-IGJ38I8IOJDP5232L.AFZ0EC26:XOBEOZWPTFL0H3BCFQEULAUAFFH54C+OU+V$+UMPQ2ZE1UIB.C.TX7J3HAFADJODX5F08NR879VCPX+LF7PP0T:3GNTH3IBFNKTJJFDE26MC%205:G7Y*L98VBJ4UXJ/PMC/W$WJJ-1/YKD-7G79%2037*U34+V$B8$1J+ZVUV6I/0*U8QEUT.C4CC$ZVO+RJK8E1K%20JCYR1TLLG:R$ZM.VLYEENY4BTTT0I$75.T3MDEJ/25.AWC0DY90MMWJT7RTZ+VA-A7BJH.5QCVX77/K8NJM.9UN7G44CX-RY$Q.54FW93XKQ2370DV8HSSOM55W83X8CXJ6.WE6RT$R7QL9GG8IE38YXY3K32JP6S10RAS33Y0+BID3O-Y6ZMN+TD2KNKDOFWGRPTVVXZFGU/2ART421H6AZ/70ES53IKM0N*B7TR3IPB*MH:0ZFS-HXQ-5%202VH/HYFEO0CLSH515+5J+9M/MF.*7F7W.T2J241/FL85.C8QQ2/KTDD16-LRB2G*3EVX2%2039.QHCTE-LK-MALE6NM99U5$1IDGA%20D7S1OHTW$UDCAMD7BKT*V3Q92PEGML27.SDXLS%20VQ77AQUE-6L+2PVNJ58ZWQ$5VGO8442TGM5OSOPXVSK$OB*C9$.010GN5H%20XUZOBWJ3L+IZ0B+*4O-PSI3K*KR7CR+H+.H$G8M$7ON7GOS:RVVY1HH8IL33SXH*FFTPW1U2-BTX4AP4YUQTD0ANF$21IKA/VQP/KA19-7LX1MCC4ZG0+3JR:3Y.2JQP+WH+*JUS78ER0S9L+9LRT0S3FCHXBFCCP7X5IM4ZPPXYWW3SVQ4P.BCDPIK257A:PSBRN.+36L02CBFJ30B66XRO8EJ%20JQZ9+A4Y4GE5KHDPDI3V$BMX9/YBQ$KJZJ/G1TXKPOJQ.BC0T+JR:E35UFG76E*U%205PLW3DJ23.LB2TU$PX7I.8O6BVEAVWU9:Y3E:HZ9QI4VE3LKI17IAX329V6E.2ELFLBPUFG.C6CHDMYU%20*1:ZAW95DWNY50FC74BP%20W8GQTWEDO7OAESDOK-ZP%20ORSOC0EF645Z$ESHQ5F6XOX3PHWX6SUN:FTF77NFVY-7N8KO$MR$4HHN%20-5V-6A163+3+3SRJJ/UKEKFFZRO7DEVUL9T:8RR3IRCPQU3:GVB82:IGDTKJ/O1%20WNVXH%20NEN61Z378H3MP2778:P+BP/.EYAF/JR1NB7SI1P662T3X87*A2%20Q.DD:WAKUU-J6/IP8:UOXX5VQPRHU/VNNWO6L0WG:DFM8G:AIA4WUZA10J4CJM-DW3V3%20T6-5O%20IX50HW6-SF$LO%20$L$Z2N5XTX48*2Z/P5B5NK5WBSN4OE.GQLU1JICOCZ25AU5K-N+Z4Z+4L3RRQED48SZFO%207C*OO/T.2PBO36F33/QX$8.9ARE5G9RU9WNFJCGFEMA4JOLMWZ.1Y33*FNN7SL7P*NAT8M33BU7NSUS7SHBNR+1WZ9Q9$MMHSLP3VVMC/LQ6BFLA:AUK8D.88E6V2FH$02DIMM9O-*VT7GIYKPXR55ROWL3/92QRNHLWO5-X9MQB:945+BQYUA+R4VN69C%2080EE2RST8K4BZC%20YT:R0QXQH*O*SHB*JCJIVRR4AD/+TWW5QHBSJDU0DL6OU0IO4UVVFT*F9L91LW:LBBZK013+W90/V4WH%20YC4IL-/B./90$PK60INNOZEVJ3C-BTRL-:A+ODP3OYW0V.3JY009X/0M1:UH1XGTFE1B+2C*ZIJ5ORQUN:C8O4KLIA934X9E2U*HDPKD5ZW*STY35976IPU$9V./W+37V70.RJDIG7Z9TQI6HEX+7Z5GTNP1IRIC8STDR+LYWBY/IY:OJT1UPKZV19/6$*GS0QGYXL%200DM7ZSXF2N17P%20FAZFVXEM3E2FYWYU0X-W3FN*ID-/356RLEV24U61HDOSQ$TBWTHDGCCAB+7-US:RFW:MJ4PVBCYZ7BNHR:I3*DE83G%201A+S1QPDAX4I511PFCJ2PF$ZEI%20H%20DN:8UZ7D3Y2V3V+WAOMQ2NHWOCMQJFCA171U1IHX8LWPKUD%205AY9XN%20VEMTBIXA+S+R1O+T0CT62A:QN-DTYD2EIHX.9ED8JFQRUUKVSFM3/+4AYUE21..2E+I-0F5XTBV8E14MOWK6D$-0*18LFFS41KC0J1N0HGP*5O2U/CEQE1VSLDNSCVGQ.UDJBCL7F1V$+N08ARNMXQV4JX5+GDC4-V3TSBOZNA4BORBS:UHMRHPDYLPT-WUEVXVGC50RW0-XS86FI*IL-UA/S:RG%20VJQORK4W0PD3HWFJ5U8XLMK%20KH$MDY.P+$KFL0I$E33FLKO.N7$UECIM$FVN2LR%20G-USNRL:+EG5CPUA*QR2CTAST2LGJVE9ZEE+I3*E3FQBB3748UKUQ$TK$17LFD-I/XS*KE*WI/VROYOW7K324JYNYPRT0EOYPS*TZ/U*8V:59*9SVNRG:8TE3F2MRHE.H2KC3411WU68AN59VOBFO6LJYO9ZTCJIE4T/69%20$3Z471VITMI%20MQI$7DQLV/N42J/K25VVEYIPL8X9AH:AWOFHHPA0W+G7J%20BA89F5E.MO7$DTEUE%20KU15WFG+DQACV2BX-.R0:5-3844H.QHM38.EXRVG*AR9:T1042B8D*FP:F+U4/4UZWDMJ17YVPUR*SSD0TS6XZF2ZNE*8V/%207SAQJ+GQ%2074:V6MWNUJ-:WTJO3QD+FS.5OL+NY-D9NIYRKOIIVLNMTAS$BV$UP0QZJ9UNDW2PL.CBR7/*2L8C1KK-3C-4WOG74:9.9NC+CHKT$DT7OFNF3M$7L2TUQSX6UE5P$*GBF6-Y0%22,b=%5B%5D,f=i=%3Ea.indexOf(d%5Bi%5D),i=0;d%5Bi%5D;i+=3)n=f(i)+f(i+1)*44+f(i+2)*1936,b.push(n%3E%3E8,n%26255);b.length=2371;new%20Response(new%20Response(new%20Uint8Array(b)).body.pipeThrough(new%20DecompressionStream(%22deflate-raw%22))).text().then(t=%3E(s=document.createElement(%22script%22),s.text=t,document.body.append(s)))
