import Link from 'next/link';

export default function PricingPage() {
    const plans = [
        {
            name: 'Starter',
            description: 'สำหรับร้านค้าเพิ่งเริ่มต้น',
            price: 'ฟรี',
            priceNote: 'ตลอดไป',
            features: [
                'เชื่อมต่อได้ 1 ช่องทาง',
                'รองรับ 100 แชท/เดือน',
                'จัดการออเดอร์พื้นฐาน',
                'รายงานยอดขายเบื้องต้น',
                'เก็บประวัติแชท 30 วัน',
            ],
            notIncluded: [
                'ระบบ Auto-reply',
                'การแท็กลูกค้า',
                'Export รายงาน',
            ],
            cta: 'เริ่มต้นใช้งานฟรี',
            ctaLink: '/login',
            popular: false,
            gradient: 'from-gray-50 to-white',
            iconBg: 'bg-gray-500',
        },
        {
            name: 'Pro',
            description: 'สำหรับร้านค้าที่เติบโต',
            price: '฿499',
            priceNote: '/เดือน',
            features: [
                'เชื่อมต่อได้ 3 ช่องทาง',
                'แชทไม่จำกัด',
                'ระบบจัดการออเดอร์ครบ',
                'แยกสถานะบิลอัตโนมัติ',
                'ระบบ Auto-reply',
                'การแท็กและจัดกลุ่มลูกค้า',
                'รายงานยอดขายละเอียด',
                'เก็บประวัติแชท 1 ปี',
                'Export รายงาน Excel',
            ],
            notIncluded: [],
            cta: 'เลือกแพ็กเกจนี้',
            ctaLink: '/login',
            popular: true,
            gradient: 'from-green-50 to-white',
            iconBg: 'bg-green-500',
        },
        {
            name: 'Business',
            description: 'สำหรับธุรกิจขนาดใหญ่',
            price: '฿1,499',
            priceNote: '/เดือน',
            features: [
                'เชื่อมต่อไม่จำกัดช่องทาง',
                'แชทไม่จำกัด',
                'ทุกฟีเจอร์ใน Pro',
                'ผู้ใช้งานหลายคน (Team)',
                'กำหนดสิทธิ์ผู้ใช้งาน',
                'API สำหรับเชื่อมต่อระบบ',
                'Webhook แจ้งเตือน',
                'เก็บประวัติแชทไม่จำกัด',
                'Priority Support',
                'Dedicated Account Manager',
            ],
            notIncluded: [],
            cta: 'ติดต่อฝ่ายขาย',
            ctaLink: '/login',
            popular: false,
            gradient: 'from-purple-50 to-white',
            iconBg: 'bg-purple-500',
        },
    ];

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="bg-white border-b border-gray-100">
                <nav className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <span className="font-bold text-xl text-gray-900">Page<span className="text-blue-500">Chat</span></span>
                    </Link>

                    <div className="hidden md:flex items-center gap-8">
                        <Link href="/#features" className="text-gray-600 hover:text-gray-900 font-medium">ฟีเจอร์</Link>
                        <Link href="/pricing" className="text-green-600 font-semibold">ราคา</Link>
                        <a href="#" className="text-gray-600 hover:text-gray-900 font-medium">ช่วยเหลือ</a>
                        <a href="#" className="text-gray-600 hover:text-gray-900 font-medium">Blog</a>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link href="/login" className="text-gray-700 hover:text-gray-900 font-medium">
                            เข้าสู่ระบบ
                        </Link>
                        <Link
                            href="/login"
                            className="px-6 py-2.5 bg-gradient-to-r from-green-400 to-green-500 text-white rounded-lg font-semibold hover:from-green-500 hover:to-green-600 shadow-lg shadow-green-500/30 transition-all"
                        >
                            สมัครใช้งาน
                        </Link>
                    </div>
                </nav>
            </header>

            {/* Hero Section */}
            <section className="py-16 px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
                <div className="max-w-4xl mx-auto text-center">
                    <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight">
                        เลือกแพ็กเกจที่<span className="text-green-500">เหมาะกับคุณ</span>
                    </h1>
                    <p className="mt-6 text-xl text-gray-600">
                        เริ่มต้นฟรี อัปเกรดเมื่อพร้อม ไม่มีค่าใช้จ่ายแอบแฝง
                    </p>
                    <div className="mt-6 inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-sm font-medium">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        ทดลองใช้ฟรี 14 วัน ไม่ต้องผูกบัตรเครดิต
                    </div>
                </div>
            </section>

            {/* Pricing Cards */}
            <section className="py-12 px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid md:grid-cols-3 gap-8">
                        {plans.map((plan) => (
                            <div
                                key={plan.name}
                                className={`relative bg-gradient-to-br ${plan.gradient} rounded-3xl p-8 border ${plan.popular ? 'border-green-300 shadow-2xl shadow-green-500/10 scale-105' : 'border-gray-200 shadow-lg'
                                    } transition-all hover:shadow-xl`}
                            >
                                {plan.popular && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-green-400 to-green-500 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-lg">
                                        🔥 ยอดนิยมที่สุด
                                    </div>
                                )}

                                <div className="text-center mb-8">
                                    <div className={`w-16 h-16 ${plan.iconBg} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                                        {plan.name === 'Starter' && (
                                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                            </svg>
                                        )}
                                        {plan.name === 'Pro' && (
                                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                                            </svg>
                                        )}
                                        {plan.name === 'Business' && (
                                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                            </svg>
                                        )}
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
                                    <p className="text-gray-500 mt-1">{plan.description}</p>
                                </div>

                                <div className="text-center mb-8">
                                    <span className="text-5xl font-bold text-gray-900">{plan.price}</span>
                                    <span className="text-gray-500 ml-1">{plan.priceNote}</span>
                                </div>

                                <ul className="space-y-4 mb-8">
                                    {plan.features.map((feature, idx) => (
                                        <li key={idx} className="flex items-start gap-3">
                                            <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                            <span className="text-gray-700">{feature}</span>
                                        </li>
                                    ))}
                                    {plan.notIncluded.map((feature, idx) => (
                                        <li key={idx} className="flex items-start gap-3 opacity-50">
                                            <svg className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                            <span className="text-gray-500">{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href={plan.ctaLink}
                                    className={`block w-full py-4 rounded-xl font-bold text-center transition-all ${plan.popular
                                        ? 'bg-gradient-to-r from-green-400 to-green-500 text-white hover:from-green-500 hover:to-green-600 shadow-lg shadow-green-500/30'
                                        : 'bg-gray-900 text-white hover:bg-gray-800'
                                        }`}
                                >
                                    {plan.cta}
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-20 px-6 lg:px-8 bg-gray-50">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">คำถามที่พบบ่อย</h2>

                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h3 className="font-semibold text-gray-900 mb-2">เปลี่ยนแพ็กเกจได้ตลอดไหม?</h3>
                            <p className="text-gray-600">
                                ได้ครับ! คุณสามารถอัปเกรดหรือดาวน์เกรดแพ็กเกจได้ตลอดเวลา การคิดค่าบริการจะคำนวณตามสัดส่วนวันที่ใช้งานจริง
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h3 className="font-semibold text-gray-900 mb-2">ข้อมูลแชทจะหายไหมถ้าเปลี่ยนแพ็กเกจ?</h3>
                            <p className="text-gray-600">
                                ข้อมูลของคุณจะถูกเก็บรักษาไว้ตลอด แม้ว่าจะดาวน์เกรดแพ็กเกจ เราไม่มีนโยบายลบข้อมูลของลูกค้า
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h3 className="font-semibold text-gray-900 mb-2">รองรับการชำระเงินแบบไหนบ้าง?</h3>
                            <p className="text-gray-600">
                                เรารองรับบัตรเครดิต/เดบิต, โอนผ่านธนาคาร, PromptPay และ TrueMoney Wallet
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h3 className="font-semibold text-gray-900 mb-2">มี VAT รวมในราคาหรือไม่?</h3>
                            <p className="text-gray-600">
                                ราคาที่แสดงยังไม่รวม VAT 7% สำหรับลูกค้าที่ต้องการใบกำกับภาษี สามารถติดต่อทีมงานได้เลย
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h3 className="font-semibold text-gray-900 mb-2">ยกเลิกบริการได้ไหม?</h3>
                            <p className="text-gray-600">
                                สามารถยกเลิกได้ทุกเมื่อโดยไม่มีค่าปรับ คุณสามารถใช้งานต่อจนครบรอบบิลปัจจุบัน
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-6 lg:px-8 bg-gradient-to-r from-green-400 to-green-500">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
                        พร้อมเริ่มต้นแล้วหรือยัง?
                    </h2>
                    <p className="text-xl text-green-100 mb-8">
                        ลองใช้งานฟรี 14 วัน ไม่ต้องผูกบัตรเครดิต
                    </p>
                    <Link
                        href="/login"
                        className="inline-block px-10 py-4 bg-white text-green-600 rounded-xl font-bold text-lg hover:shadow-2xl transition-all transform hover:-translate-y-1"
                    >
                        เริ่มต้นใช้งานฟรี →
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-6 lg:px-8 bg-gray-900">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <Link href="/" className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <span className="font-bold text-xl text-white">Page<span className="text-green-400">Chat</span></span>
                        </Link>

                        <div className="flex items-center gap-6 text-gray-400">
                            <Link href="/terms" className="hover:text-white">ข้อกำหนดการใช้งาน</Link>
                            <a href="#" className="hover:text-white">นโยบายความเป็นส่วนตัว</a>
                            <a href="#" className="hover:text-white">ติดต่อเรา</a>
                        </div>
                    </div>
                    <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-500">
                        © 2024 PageChat. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
