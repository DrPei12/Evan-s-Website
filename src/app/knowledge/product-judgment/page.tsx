import type { Metadata } from 'next'
import ProductMuseumWorld from '@/components/knowledge-worlds/product-museum/ProductMuseumWorld'
import { getProductMuseumProjection } from '@/lib/knowledge-worlds/productMuseumProjection'
export const metadata: Metadata = { title: 'Product Judgment Museum | Knowledge Atlas', description: 'Explore product cases, user problems, frameworks, feature decisions, and retrospectives.', alternates: { canonical: '/knowledge/product-judgment' } }
export default function ProductJudgmentWorldPage() { return <ProductMuseumWorld projection={getProductMuseumProjection()} /> }
