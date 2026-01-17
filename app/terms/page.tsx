import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'ข้อกำหนดและเงื่อนไข | Popcorn Creator',
    description: 'ข้อกำหนดและเงื่อนไขการใช้งาน และนโยบายความเป็นส่วนตัวของ Popcorn Creator',
};

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
            <div className="max-w-4xl mx-auto px-4 py-12">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/"
                        className="inline-flex items-center text-purple-400 hover:text-purple-300 transition-colors"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        กลับหน้าหลัก
                    </Link>
                </div>

                {/* Content Card */}
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-8 md:p-12 shadow-2xl">
                    {/* Terms of Service */}
                    <article className="prose prose-invert prose-purple max-w-none">
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                            ข้อกำหนดและเงื่อนไขการใช้งาน (Terms of Service)
                        </h1>
                        <p className="text-purple-300 mb-8">
                            <strong>ปรับปรุงล่าสุด:</strong> มกราคม 2569
                        </p>

                        <p className="text-gray-300 leading-relaxed">
                            ยินดีต้อนรับสู่ <strong className="text-white">Popcorn Creator</strong> (ซึ่งต่อไปจะเรียกว่า &quot;เรา&quot; หรือ &quot;เว็บไซต์&quot;)
                            การเข้าใช้งานเว็บไซต์{' '}
                            <a href="https://popcorn-creator.com" className="text-purple-400 hover:text-purple-300" target="_blank" rel="noopener noreferrer">
                                https://popcorn-creator.com
                            </a>{' '}
                            และบริการที่เกี่ยวข้อง ถือว่าคุณได้อ่าน เข้าใจ และตกลงยอมรับข้อกำหนดและเงื่อนไขการใช้งานฉบับนี้
                            หากคุณไม่ยอมรับ โปรดหยุดการใช้งานทันที
                        </p>

                        <hr className="border-white/20 my-8" />

                        <Section title="1. คำอธิบายบริการ">
                            <p>
                                Popcorn Creator เป็นแพลตฟอร์มบนเว็บไซต์ที่ให้บริการสร้าง สร้างสรรค์ และจัดการเนื้อหาสำหรับโซเชียลมีเดีย
                                เช่น การสร้างข้อความ แนวคิดคอนเทนต์ หรือสื่อดิจิทัล เพื่อใช้บนแพลตฟอร์มต่าง ๆ รวมถึง TikTok
                            </p>
                        </Section>

                        <Section title="2. คุณสมบัติของผู้ใช้งาน">
                            <p>
                                ผู้ใช้งานต้องมีอายุไม่ต่ำกว่า 13 ปีบริบูรณ์ และมีความสามารถตามกฎหมายในการยอมรับข้อกำหนดนี้
                            </p>
                        </Section>

                        <Section title="3. บัญชีผู้ใช้งาน">
                            <ul>
                                <li>ผู้ใช้งานมีหน้าที่รับผิดชอบในการรักษาความลับของบัญชีและรหัสผ่าน</li>
                                <li>ผู้ใช้งานต้องให้ข้อมูลที่ถูกต้อง ครบถ้วน และเป็นปัจจุบัน</li>
                                <li>การกระทำใด ๆ ที่เกิดขึ้นภายใต้บัญชีของผู้ใช้งาน ถือเป็นความรับผิดชอบของผู้ใช้งานทั้งหมด</li>
                            </ul>
                        </Section>

                        <Section title="4. การใช้งานที่อนุญาตและข้อห้าม">
                            <p>ผู้ใช้งานตกลงว่าจะไม่ใช้บริการในลักษณะที่:</p>
                            <ul>
                                <li>ผิดกฎหมาย หรือขัดต่อศีลธรรมอันดี</li>
                                <li>ละเมิดสิทธิ์ในทรัพย์สินทางปัญญาของผู้อื่น</li>
                                <li>สร้างหรือเผยแพร่เนื้อหาที่เป็นอันตราย หลอกลวง ล่วงละเมิด หรือไม่เหมาะสม</li>
                                <li>พยายามเข้าถึงระบบ เซิร์ฟเวอร์ หรือข้อมูลโดยไม่ได้รับอนุญาต</li>
                            </ul>
                        </Section>

                        <Section title="5. ทรัพย์สินทางปัญญา">
                            <p>
                                เนื้อหา โค้ด ระบบ และองค์ประกอบทั้งหมดของเว็บไซต์ เป็นทรัพย์สินทางปัญญาของ Popcorn Creator หรือผู้ให้สิทธิ์
                                ผู้ใช้งานยังคงเป็นเจ้าของเนื้อหาที่ตนเองสร้างขึ้นผ่านระบบ
                            </p>
                        </Section>

                        <Section title="6. บริการของบุคคลที่สาม">
                            <p>
                                เว็บไซต์อาจมีการเชื่อมต่อหรือใช้งานบริการของบุคคลที่สาม (เช่น API ของโซเชียลมีเดีย)
                                เราไม่รับผิดชอบต่อเนื้อหา นโยบาย หรือความพร้อมใช้งานของบริการดังกล่าว
                            </p>
                        </Section>

                        <Section title="7. การระงับหรือยกเลิกการใช้งาน">
                            <p>
                                เราขอสงวนสิทธิ์ในการระงับหรือยกเลิกการให้บริการแก่ผู้ใช้งาน
                                หากพบว่ามีการละเมิดข้อกำหนดหรือใช้งานในทางที่ไม่เหมาะสม
                            </p>
                        </Section>

                        <Section title="8. การปฏิเสธความรับผิด">
                            <p>
                                บริการจัดให้ตามสภาพที่เป็นอยู่ (&quot;as is&quot;) เราไม่รับประกันว่าบริการจะปราศจากข้อผิดพลาด
                                หรือสามารถใช้งานได้อย่างต่อเนื่อง
                            </p>
                        </Section>

                        <Section title="9. การจำกัดความรับผิด">
                            <p>
                                เราจะไม่รับผิดชอบต่อความเสียหายทางอ้อม ความเสียหายพิเศษ
                                หรือความเสียหายที่เกิดจากการใช้งานหรือไม่สามารถใช้งานบริการได้
                            </p>
                        </Section>

                        <Section title="10. การเปลี่ยนแปลงข้อกำหนด">
                            <p>
                                เราขอสงวนสิทธิ์ในการแก้ไขข้อกำหนดนี้ได้ทุกเวลา
                                การใช้งานต่อหลังจากมีการแก้ไข ถือว่าผู้ใช้งานยอมรับข้อกำหนดที่ปรับปรุงแล้ว
                            </p>
                        </Section>

                        <Section title="11. การติดต่อ">
                            <p>หากมีข้อสงสัยเกี่ยวกับข้อกำหนดนี้ สามารถติดต่อได้ที่:</p>
                            <p>
                                อีเมล:{' '}
                                <a href="mailto:support@popcorn-creator.com" className="text-purple-400 hover:text-purple-300">
                                    support@popcorn-creator.com
                                </a>
                            </p>
                        </Section>

                        <hr className="border-white/20 my-12" />

                        {/* Privacy Policy */}
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                            นโยบายความเป็นส่วนตัว (Privacy Policy)
                        </h1>
                        <p className="text-purple-300 mb-8">
                            <strong>ปรับปรุงล่าสุด:</strong> มกราคม 2569
                        </p>

                        <p className="text-gray-300 leading-relaxed">
                            Popcorn Creator ให้ความสำคัญกับความเป็นส่วนตัวของผู้ใช้งาน
                            นโยบายฉบับนี้อธิบายถึงการเก็บรวบรวม การใช้ และการคุ้มครองข้อมูลส่วนบุคคลของคุณ
                        </p>

                        <hr className="border-white/20 my-8" />

                        <Section title="1. ข้อมูลที่เราเก็บรวบรวม">
                            <p>เราอาจเก็บข้อมูลดังต่อไปนี้:</p>
                            <ul>
                                <li>ข้อมูลส่วนบุคคล เช่น ชื่อ อีเมล</li>
                                <li>ข้อมูลการใช้งานเว็บไซต์ เช่น IP address ประเภทเบราว์เซอร์ และบันทึกการใช้งาน</li>
                                <li>ข้อมูลที่ผู้ใช้งานสร้างหรือป้อนเข้าสู่ระบบ</li>
                            </ul>
                        </Section>

                        <Section title="2. วัตถุประสงค์ในการใช้ข้อมูล">
                            <p>เราใช้ข้อมูลเพื่อ:</p>
                            <ul>
                                <li>ให้บริการและพัฒนาคุณภาพของระบบ</li>
                                <li>ติดต่อสื่อสารและให้การสนับสนุนผู้ใช้งาน</li>
                                <li>วิเคราะห์การใช้งานเพื่อปรับปรุงประสบการณ์ผู้ใช้</li>
                            </ul>
                        </Section>

                        <Section title="3. การเปิดเผยข้อมูลแก่บุคคลที่สาม">
                            <p>เราไม่ขายหรือเปิดเผยข้อมูลส่วนบุคคลของคุณแก่บุคคลที่สาม เว้นแต่:</p>
                            <ul>
                                <li>ได้รับความยินยอมจากผู้ใช้งาน</li>
                                <li>เป็นไปตามกฎหมาย หรือคำสั่งของหน่วยงานรัฐ</li>
                                <li>ใช้บริการของผู้ให้บริการภายนอกที่จำเป็นต่อการดำเนินงาน</li>
                            </ul>
                        </Section>

                        <Section title="4. คุกกี้ (Cookies)">
                            <p>
                                เว็บไซต์อาจใช้คุกกี้เพื่อปรับปรุงประสบการณ์การใช้งาน
                                ผู้ใช้งานสามารถตั้งค่าเบราว์เซอร์เพื่อปฏิเสธคุกกี้ได้
                            </p>
                        </Section>

                        <Section title="5. ความปลอดภัยของข้อมูล">
                            <p>
                                เราใช้มาตรการทางเทคนิคและการจัดการที่เหมาะสมเพื่อปกป้องข้อมูลส่วนบุคคลจากการเข้าถึงโดยไม่ได้รับอนุญาต
                            </p>
                        </Section>

                        <Section title="6. สิทธิของเจ้าของข้อมูล">
                            <p>
                                ผู้ใช้งานมีสิทธิ์เข้าถึง แก้ไข หรือลบข้อมูลส่วนบุคคลของตนเอง
                                ตามที่กฎหมายคุ้มครองข้อมูลส่วนบุคคลกำหนด
                            </p>
                        </Section>

                        <Section title="7. การเปลี่ยนแปลงนโยบายความเป็นส่วนตัว">
                            <p>
                                เราอาจปรับปรุงนโยบายนี้เป็นครั้งคราว
                                การใช้งานต่อถือว่าคุณยอมรับนโยบายที่ปรับปรุงแล้ว
                            </p>
                        </Section>

                        <Section title="8. การติดต่อ">
                            <p>หากมีคำถามเกี่ยวกับนโยบายความเป็นส่วนตัว สามารถติดต่อได้ที่:</p>
                            <p>
                                อีเมล:{' '}
                                <a href="mailto:support@popcorn-creator.com" className="text-purple-400 hover:text-purple-300">
                                    support@popcorn-creator.com
                                </a>
                            </p>
                        </Section>
                    </article>
                </div>

                {/* Footer */}
                <div className="mt-8 text-center text-gray-400 text-sm">
                    <p>© 2569 Popcorn Creator. All rights reserved.</p>
                </div>
            </div>
        </div>
    );
}

// Reusable Section Component
function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="mb-8">
            <h2 className="text-xl md:text-2xl font-semibold text-white mb-4">{title}</h2>
            <div className="text-gray-300 leading-relaxed space-y-4">
                {children}
            </div>
        </section>
    );
}
