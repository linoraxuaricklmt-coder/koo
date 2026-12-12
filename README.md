# iVualt • คลังส่วนตัวบน iPad

เว็บแอปภาษาไทยแบบ Static ใช้ Safari รุ่นปัจจุบันผ่าน HTTPS ตัวแอปทำงานบนอุปกรณ์ ไม่ต้องติดตั้งแพ็กเกจหรือใช้เซิร์ฟเวอร์ฐานข้อมูล ฟอนต์ Bai Jamjuree น้ำหนัก 300, 400, 500, 600 และ 700 นำมาจาก [Google Fonts](https://fonts.googleapis.com/css2?family=Bai+Jamjuree:wght@300;400;500;600;700&display=swap) และฝังใน styles.css เพื่อใช้งานออฟไลน์ มีใบอนุญาตท้ายไฟล์นี้

**ก่อนใช้กับข้อมูลสำคัญ** โค้ดชุดนี้ยังไม่ได้ผ่านการตรวจความปลอดภัยโดยผู้เชี่ยวชาญอิสระหรือการรับรองบน iPad จริง ทดลองด้วยข้อมูลสมมติและทดสอบการกู้คืนก่อน เลือกรหัสผ่านหลักแบบยาวที่ไม่ใช้ซ้ำ การเก็บทั้งรหัสผ่านและคีย์ 2FA ของบัญชีเดียวกันไว้ในคลังเดียวลดการแยกปัจจัยยืนยันตัวตน หลีกเลี่ยงการเก็บ PIN ธนาคารหรือ CVV ร่วมกับเลขบัตรจริง และตรวจเงื่อนไขของธนาคาร

## เผยแพร่บน GitHub Pages จาก iPad

1. บันทึก ZIP ในแอปไฟล์ แตะ ZIP เพื่อแตกไฟล์ เปิดโฟลเดอร์ `ivualt` จะพบไฟล์ 10 ไฟล์ ตรวจสอบว่าเห็น `index.html` พร้อมไฟล์ JavaScript ทั้ง 5 ไฟล์
2. ใช้ Safari เข้าสู่ GitHub เลือก **New repository** ตั้งชื่อเช่น `ivualt` เลือก Public หากใช้ Pages แผนฟรี ไม่ต้องสร้าง README อัตโนมัติ แล้วกด Create repository แนะนำบัญชีหรือโดเมนเฉพาะที่ไม่มีเว็บอื่นใช้ origin เดียวกัน เปิด 2FA สำหรับบัญชี GitHub และจำกัดสิทธิ์ผู้เขียน
3. เลือก **uploading an existing file** หรือ **Add file → Upload files → choose your files** เลือกไฟล์ทั้ง 10 ภายในโฟลเดอร์ กด **Commit changes** ลงสาขา `main` ให้ `index.html` อยู่ที่ root ของ repository ห้ามอัปโหลด ZIP ไฟล์สำรอง CSV หรือข้อมูลจริง
4. เปิด **Settings → Pages → Build and deployment → Deploy from a branch** ตั้ง Branch เป็น `main` และโฟลเดอร์เป็น `/(root)` แล้ว Save เปิด Enforce HTTPS เมื่อพร้อมใช้งาน
5. รอหน้า Pages แจ้งว่าเผยแพร่แล้ว กด Visit site หรือเปิด `https://<username>.github.io/<repo>/` โดยแทนชื่อให้ถูกต้องและใส่เครื่องหมายทับท้าย URL หากอัปโหลดทั้งโฟลเดอร์ไว้ใต้ root ให้เพิ่ม `ivualt/` ต่อท้าย ทุกพาธที่แอปใช้เป็นพาธสัมพัทธ์ ไม่ควรเปิดไฟล์ HTML โดยตรงจากแอปไฟล์
6. หากพบ 404 ให้ตรวจชื่อไฟล์ ตัวพิมพ์เล็กใหญ่ ตำแหน่ง index.html และสถานะ Actions → pages build and deployment ตรวจ URL ก่อนป้อนรหัส ตรวจสอบการแก้ไขโค้ดทุกครั้งก่อนเผยแพร่

## ติดตั้งและทดสอบออฟไลน์

1. เปิดเว็บจาก **Safari** ขณะออนไลน์ รอข้อความ **พร้อมใช้ออฟไลน์** กดปุ่มแชร์ → **เพิ่มไปยังหน้าจอโฮม** (Add to Home Screen) → เปิดเป็นเว็บแอปหากมีตัวเลือก → เพิ่ม หากไม่พบคำสั่ง ให้เลื่อนลงหรือแก้ไขรายการคำสั่งแชร์
2. เปิดจากไอคอนหน้าจอโฮมขณะยังออนไลน์ รอให้พร้อมออฟไลน์อีกครั้ง ทดสอบเปิดโหมดเครื่องบิน ปิดแล้วเปิดแอป ทดลองปลดล็อกและดูข้อมูลตัวอย่าง คลังใน Safari กับไอคอนโฮมอาจอยู่คนละพื้นที่จัดเก็บ ควรเริ่มใส่ข้อมูลในไอคอนที่จะใช้จริง
3. PIN ตัวอย่างคือ **789837** สำหรับดูรายการจำลอง 6 ประเภท รวมถึง TOTP และ QR ที่คำนวณจริงจากค่าตัวอย่าง ไปที่ **ตั้งค่า → เปลี่ยน PIN / รหัสผ่านหลัก** ป้อนรหัสเดิม กำหนด PIN หกหลักหรือรหัสผ่านยาวอย่างน้อย 12 ตัว ยืนยันแล้วลองล็อกและปลดล็อกใหม่ ระบบบังคับเปลี่ยนก่อนเพิ่ม แก้ไข นำเข้า ส่งออก หรือตั้ง Passkey ลบข้อมูลทดลองและล้างถังขยะเมื่อต้องการ
4. ไม่ต้องเปิดอินเทอร์เน็ตเพื่อดู แก้ไข คำนวณ TOTP สร้าง QR หรือสำรองข้อมูลหลังติดตั้ง การเปิดลิงก์เว็บไซต์ภายนอก การดาวน์โหลดอัปเดต และบริการ Passkey ของระบบอาจต้องใช้เครือข่าย การตั้งเวลาเครื่องผิดจะทำให้ TOTP ใช้ไม่ได้
5. เมื่อต้องการอัปเดต ให้สำรองคลังก่อน เปลี่ยนเลขเวอร์ชัน `nameOfCache` ใน `sw.js` ทุกครั้งที่เปลี่ยนไฟล์ เผยแพร่ แล้วเปิดเว็บออนไลน์ ปิดทุกแท็บและหน้าต่างของแอปแล้วเปิดใหม่ เพื่อให้ Service Worker ใหม่เข้าควบคุม การเปลี่ยนโดเมนหรือพาธสร้างพื้นที่คลังใหม่ ให้ย้ายผ่านไฟล์สำรอง

## เปลี่ยนเป็น icon.png

รุ่นนี้ใช้ `./icon.svg` เพื่อคงจำนวนไฟล์ 10 ไฟล์ Safari บางรุ่นอาจสร้างไอคอนเองหากไม่รองรับ SVG สำหรับหน้าจอโฮม

1. สร้าง PNG สี่เหลี่ยมจัตุรัส 512 × 512 พิกเซล พื้นทึบ ไม่ตัดมุมเอง ชื่อ `icon.png` แล้วอัปโหลดข้าง index.html
2. แก้ `href` ของ `rel="icon"` และ `rel="apple-touch-icon"` ใน index.html เป็น `./icon.png` หากต้องการเปลี่ยนโลโก้ในแอปด้วย ให้เปลี่ยน `./icon.svg` เป็น `./icon.png` ใน index.html และ app.js ทุกจุด
3. ใน manifest.json ตั้ง `icons` เป็น `[{"src":"./icon.png","sizes":"512x512","type":"image/png","purpose":"any"}]`
4. เพิ่ม `'./icon.png'` ใน assets ของ sw.js แล้วเพิ่มเวอร์ชันแคช หากเลิกใช้ SVG ทุกแห่งจึงนำ SVG ออกจากรายการและจาก repository ได้ สำรองข้อมูลและยืนยันว่ากู้คืนได้ก่อนลบไอคอนหน้าจอโฮมเดิมเพื่อติดตั้งใหม่

## วิธีใช้งาน

- แนวนอนกว้างตั้งแต่ 1024 CSS pixels แสดงเมนู รายการ และรายละเอียดพร้อมกัน หน้าจอแคบใช้เมนูมุมซ้ายบนและปุ่มย้อนกลับ ลากลูกบาศก์เพื่อหมุน ปุ่มดวงอาทิตย์หรือดวงจันทร์สลับธีม ปรับระดับการเคลื่อนไหวในตั้งค่า หากเปิด Reduce Motion ในระบบ แอปจะปิดการเคลื่อนไหวอัตโนมัติ
- แตะชื่อโปรไฟล์เพื่อจัดการหรือดูทั้งหมด โปรไฟล์ใช้รหัสหลักร่วมกัน การลบโปรไฟล์ทำได้เมื่อไม่มีรายการ รวมถึงในถังขยะ ย้ายรายการด้วยการแก้ไขโปรไฟล์ในแต่ละรายการ
- เลือก **เพิ่มรายการ** เลือกประเภทและกรอกชื่อ เพิ่มฟิลด์หรือแนบภาพได้หลายรูป ภาพที่เบราว์เซอร์อ่านได้จะถูกแปลงเป็น JPEG คุณภาพ 83% ด้านยาวไม่เกิน 1,800 พิกเซล โปรดเก็บต้นฉบับแยกต่างหาก ขนาดคลังใหญ่ทำให้การบันทึกและเปิดใช้หน่วยความจำมากขึ้น
- แตะจุดซ่อนเพื่อดูรหัส แตะไอคอนขยายเพื่อแยกตำแหน่งอักขระ หรือคัดลอกด้วยไอคอนกระดาษซ้อน แตะบัตรเพื่อพลิกดูด้านหลัง แตะภาพเพื่อซูม วันที่หมดอายุและวันต่ออายุจะมีเครื่องหมายเตือนเมื่อเหลือไม่เกิน 90 วัน รวมถึงรายการที่หมดอายุแล้ว
- ในหน้าแก้ไขรหัสผ่าน แตะ **สุ่มรหัสผ่าน** เลือกความยาว 8–64 ตัวหรือ Passphrase 8 คำประสม ค่า entropy ในเครื่องสุ่มคิดจากจำนวนตัวเลือกอิสระ ส่วนคะแนนข้อความที่ป้อนเองเป็นการประมาณเท่านั้น การกู้ประวัติเปลี่ยนเฉพาะสำเนาในคลัง ไม่มีผลต่อบัญชีภายนอก
- 2FA รองรับ Base32 และ otpauth แบบ TOTP SHA-1 จำนวน 6 หรือ 8 หลัก ตั้งรอบได้ผ่าน URI ค่าเริ่มต้น 30 วินาที QR Wi-Fi ใช้ WPA สำหรับ WPA2 และ SAE สำหรับ WPA3 การเชื่อมต่อขึ้นกับแอปสแกนและอุปกรณ์ ใช้ชื่อกับรหัสโดยตรงหากไม่รองรับ หลีกเลี่ยงการเปิด QR ให้ผู้อื่นเห็น
- ค้นหาแบบเรียงอักขระ กรองด้วยแท็ก สถานะ 2FA รายการโปรดและวันหมดอายุ ใช้ **ศูนย์ความปลอดภัย** เพื่อดูความเสี่ยงและแตะตัวเลขเพื่อกรอง คะแนนเป็นร้อยละของรายการนอกถังขยะที่ไม่พบปัญหาตามเกณฑ์ภายใน ไม่ตรวจฐานข้อมูลรั่วไหลภายนอก
- คีย์ลัด ⌘K ค้นหา, ⌘N เพิ่ม, ⌘L ล็อก, Esc ปิดหน้าต่าง ระบบหรือ Safari อาจดักคีย์บางชุดได้ ให้ใช้ปุ่มบนจอแทน
- **ตั้งค่า** ให้ปรับเวลาล็อกเอง เปิดตัวป้องกันหน้าจอเมื่อสลับแอป และเลือกล้างคลิปบอร์ดใน 15/30/60 วินาที เบราว์เซอร์อาจไม่ให้เขียนคลิปบอร์ดโดยไม่มีการแตะ หรือหยุดตัวจับเวลาเมื่ออยู่เบื้องหลัง การล้างอาจทับสิ่งที่คัดลอกภายหลัง ใช้ปุ่มล้างทันทีหรือคัดลอกข้อความอื่นทับหลังใช้ ระวัง Universal Clipboard และภาพตัวอย่างในตัวสลับแอป

## สำรองและกู้คืน

1. เลือก **ตั้งค่า → ส่งออกไฟล์สำรองเข้ารหัส** เก็บ `.ivualt.json` ในที่ปลอดภัยแยกจากเครื่องและสำรองซ้ำเมื่อมีการเปลี่ยนแปลง ไฟล์ใช้รหัสหลัก ณ วันส่งออก รวมถึงทุกโปรไฟล์ ประวัติและถังขยะ การเปลี่ยนรหัสหลักภายหลังไม่เปลี่ยนรหัสของไฟล์เก่า
2. เลือก **พิมพ์ Emergency Recovery Kit** ใช้เมนูพิมพ์ของ iPad ขยายตัวอย่างแล้วแชร์ → บันทึกไปยังไฟล์เพื่อเก็บเป็น PDF หากระบบรองรับ ช่องรหัสหลักเว้นว่างไว้ให้เขียนด้วยมือ เก็บกระดาษแยกจากไฟล์สำรอง เอกสารนี้ไม่ใช่กุญแจกู้คืนอัตโนมัติ
3. ทดสอบกู้คืนในเครื่องหรือพื้นที่ใหม่ที่ไว้ใจได้ เปิดคลัง เปลี่ยนรหัสเริ่มต้น เลือก **ตั้งค่า → นำเข้าข้อมูล** เลือกไฟล์ กรอกรหัสเมื่อส่งออก เลือก **ผสาน** เพื่อเก็บข้อมูลทั้งสองฝั่ง รายการ ID เดียวกันที่ต่างกันจะเก็บเป็นสำเนา หรือ **แทนที่** เพื่อลบรายการเดิมทุกโปรไฟล์และถังขยะ ระบบคงรหัสหลัก การตั้งค่า และ Passkey ของเครื่องปลายทาง
4. CSV ใช้ไฟล์ UTF-8 ที่มีหัวตารางจาก Safari, Chrome, Bitwarden หรือ 1Password รายการเข้าสู่ระบบจะจับคู่ชื่อ URL ชื่อผู้ใช้ รหัสผ่าน หมายเหตุ แท็ก และ TOTP เมื่อมีคอลัมน์ที่รู้จัก เลือกผสานเพื่อนำเข้าในโปรไฟล์ปัจจุบัน ตรวจสอบข้อมูลทุกครั้ง โดยเฉพาะไฟล์ต่างภาษา ประเภทข้อมูลอื่นและฟิลด์เฉพาะผู้ให้บริการอาจไม่ถูกนำเข้า ลบ CSV รวมถึงถังขยะของแอปไฟล์หลังใช้งาน
5. หากลืมรหัสหลัก ไม่มีระบบรีเซ็ตจากระยะไกล เก็บรหัสหลักและทดสอบไฟล์สำรองไว้เสมอ การล้างข้อมูลเว็บไซต์ การถอนการติดตั้ง หรือพื้นที่จัดเก็บไม่พออาจทำให้คลังสูญหาย แม้แอปขอ persistent storage แล้ว

## ขอบเขตความปลอดภัย

- ข้อมูลคลังทั้งหมดเข้ารหัสด้วย AES-256-GCM พร้อม IV 96 บิตและ salt 128 บิตสุ่มใหม่ทุกการบันทึก ใช้ PBKDF2-SHA256 150,000 รอบตามข้อกำหนด คีย์เซสชันไม่อนุญาตให้ export ไม่มีการส่งข้อมูลคลังไปยังผู้พัฒนา โปรดปิดแท็บอื่นก่อนแก้ไข เพราะแอปจะปฏิเสธการเขียนทับเวอร์ชันที่เปลี่ยนจากอีกแท็บ
- ข้อมูลสำหรับเปิดแอป เช่น สถานะรหัสเริ่มต้น โหมด PIN ตัวนับผิด เวลารอ ธีม รหัสอ้างอิง Passkey และกุญแจสาธารณะสำหรับบันทึกความผิดพลาด อยู่นอกข้อมูลลับ เมื่อมีคลังแล้ว เวลากรอกผิดจะเข้ารหัสด้วย RSA-OAEP และรวมเข้าประวัติเมื่อปลดล็อกสำเร็จ เก็บเหตุการณ์รอล่าสุด 100 ครั้งและประวัติในคลัง 500 รายการ ประวัติในเครื่องอาจถูกลบหรือเปลี่ยนแปลงได้
- ผิดทุก 5 ครั้งเริ่มรอ 30 วินาที เพิ่มเป็นสองเท่าจนถึง 30 นาที การรอจำกัดเฉพาะหน้าแอป ไม่ป้องกันการเดารหัสแบบออฟไลน์บนไฟล์ที่ถูกคัดลอก PIN หกหลักมีเพียงหนึ่งล้านค่า ควรเลือกรหัสผ่านยาวที่สุ่มอย่างปลอดภัย
- ปลดล็อกด่วนต้องใช้ HTTPS กับ WebAuthn Platform Authenticator ที่รองรับ PRF และการยืนยันผู้ใช้ ระบบใช้ผล PRF เข้ารหัสรหัสหลักสำหรับเครื่องนี้ Passkey อาจซิงก์ผ่านผู้ให้บริการของระบบ อุปกรณ์อาจขอรหัสเครื่องแทน Face ID/Touch ID หากไม่รองรับหรือยกเลิกให้ใช้รหัสหลัก การปิดฟังก์ชันลบสำเนาที่ห่อหุ้มในแอป หากต้องการลบ Passkey ออกจากระบบด้วยให้จัดการในแอปรหัสผ่าน
- การเข้ารหัสป้องกันข้อมูลที่จัดเก็บ ขณะเปิดคลังข้อมูลจะอยู่ในหน่วยความจำ และไม่สามารถรับประกันการล้างหน่วยความจำของ JavaScript ได้ทั้งหมด อุปกรณ์ที่ถูกควบคุม สคริปต์อันตราย การเปลี่ยนโค้ดบนโฮสต์ และไซต์อื่นบน origin เดียวกันเป็นความเสี่ยง GitHub Pages ที่ใช้ชื่อผู้ใช้เดียวกันแต่คนละพาธยังเป็น origin เดียวกัน การแยกชื่อ IndexedDB และแคชไม่ได้สร้างเขตความปลอดภัยใหม่
- เตรียมไฟล์สำหรับ GitHub Pages โดยไม่ต้อง build ค่าเป้าหมายภาพเคลื่อนไหว 60 fps ขึ้นอยู่กับรุ่นอุปกรณ์และภาระงาน ตรวจสอบ WebAuthn การพิมพ์ ออฟไลน์ และคีย์ลัดบน iPad ที่จะใช้งานจริง

## Font license


Copyright 2018 Bai Jamjuree (https://github.com/cadsondemak/Bai-Jamjuree)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
