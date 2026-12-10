"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiEye, FiEyeOff, FiPlus, FiSearch, FiTrash2, FiUploadCloud } from "react-icons/fi";
import { createClient } from "../lib/supabase/client";
import { adminButton, adminCard, adminInput, AdminLoading, DataTable, EmptyState, ErrorNotice, formatMoney, PageHeading } from "./admin-ui";

type ProductRow = { id: string; name: string; category_id: string | null; categories?: { name_ar: string; name_en: string } | null; image: string; price: number; old_price: number | null; stock: number | null; is_active: boolean; created_at: string };
type CategoryRow = { id: string; name_ar: string; name_en: string };
type ProductColor = { name: string; hex: string; image: string; images: string[]; productName?: string; description?: string };

export function ProductsManager() {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [active, setActive] = useState("");
  const [sort, setSort] = useState("created_at");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [colors, setColors] = useState<ProductColor[]>([]);
  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams({ page: String(page), q: query, category, active, sort });
      const [productsResponse, categoriesResponse] = await Promise.all([fetch(`/api/admin/products?${params}`, { cache: "no-store" }), fetch("/api/admin/categories", { cache: "no-store" })]);
      const productsBody = await productsResponse.json(); const categoriesBody = await categoriesResponse.json();
      if (!productsResponse.ok || !categoriesResponse.ok) throw new Error(productsBody.error ?? categoriesBody.error ?? "تعذر تحميل المنتجات.");
      setError(""); setRows(productsBody.data); setCount(productsBody.count); setCategories(categoriesBody.data.map((c: Record<string, unknown>) => ({ id: c.id as string, name_ar: c.name_ar as string, name_en: c.name_en as string })));
    } catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, [active, category, page, query, sort]);
  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, [load]);

  async function setProductActive(product: ProductRow) {
    try { const r = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !product.is_active }) }); if (!r.ok) throw new Error("تعذر تحديث حالة المنتج."); toast.success(product.is_active ? "تم إخفاء المنتج" : "تم تفعيل المنتج"); await load(); } catch (e) { toast.error(errorMessage(e)); }
  }
  async function removeProduct(product: ProductRow) {
    if (!window.confirm(`حذف «${product.name}»؟ ستبقى نسخة الاسم والسعر والصورة في الطلبات السابقة.`)) return;
    try { const r = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: "DELETE" }); if (!r.ok) throw new Error("تعذر حذف المنتج."); toast.success("تم حذف المنتج"); await load(); } catch (e) { toast.error(errorMessage(e)); }
  }

  return <div dir="rtl"><PageHeading title="المنتجات" description="إدارة كتالوج BABABDO ومخزونه وصوره." action={<Link className={adminButton} href="/admin/dashboard/products/add"><FiPlus/>إضافة منتج</Link>}/>
    <section className={`${adminCard} mb-4 grid grid-cols-[minmax(180px,1.5fr)_repeat(3,minmax(140px,1fr))] gap-3 max-[780px]:grid-cols-2 max-[520px]:grid-cols-1`}>
      <label className="relative"><span className="sr-only">بحث بالاسم أو المعرّف</span><FiSearch className="absolute right-3 top-3.5 text-gray-400"/><input className={`${adminInput} w-full pr-9`} placeholder="ابحث بالاسم أو المعرّف" value={query} onChange={(e)=>{setPage(1);setQuery(e.target.value)}}/></label>
      <select className={adminInput} aria-label="تصفية القسم" value={category} onChange={(e)=>{setPage(1);setCategory(e.target.value)}}><option value="">كل الأقسام</option>{categories.map((c)=><option key={c.id} value={c.id}>{c.name_ar}</option>)}</select>
      <select className={adminInput} aria-label="تصفية الحالة" value={active} onChange={(e)=>{setPage(1);setActive(e.target.value)}}><option value="">كل الحالات</option><option value="true">نشط</option><option value="false">مخفي</option></select>
      <select className={adminInput} aria-label="ترتيب المنتجات" value={sort} onChange={(e)=>setSort(e.target.value)}><option value="created_at">الأحدث إضافة</option><option value="name">الاسم</option><option value="price">السعر</option></select>
    </section>
    {error ? <ErrorNotice message={error}/> : loading ? <AdminLoading label="جارٍ تحميل المنتجات..."/> : rows.length ? <><DataTable headers={["المنتج","القسم","السعر","المخزون","الحالة","الإجراءات"]}>{rows.map((p)=><tr key={p.id} className="hover:bg-gray-50/80"><td className="px-4 py-3"><div className="flex items-center gap-3"><div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-gray-100"><Image src={p.image} alt={p.name} fill sizes="48px" unoptimized className="object-contain"/></div><div className="min-w-0"><p className="max-w-48 truncate font-bold">{p.name}</p><p className="mt-0.5 text-[10px] text-gray-400">{p.id}</p></div></div></td><td className="px-4 py-3 text-gray-600">{p.categories?.name_ar ?? "بدون قسم"}</td><td className="px-4 py-3 font-bold">{formatMoney(p.price)}{p.old_price != null && <del className="mr-2 text-xs text-gray-400">{formatMoney(p.old_price)}</del>}</td><td className="px-4 py-3">{p.stock == null ? <span className="text-gray-400">غير متتبع</span> : p.stock}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${p.is_active ? "bg-emerald-50 text-emerald-800" : "bg-gray-100 text-gray-500"}`}>{p.is_active ? "نشط" : "مخفي"}</span></td><td className="px-4 py-3"><div className="flex items-center gap-1"><Link className="grid size-9 place-items-center rounded-lg hover:bg-gray-100" href={`/admin/dashboard/products/${encodeURIComponent(p.id)}`} aria-label={`تعديل ${p.name}`}><FiEdit2/></Link><button onClick={()=>void setProductActive(p)} className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-gray-100" aria-label={p.is_active ? "إخفاء المنتج" : "تفعيل المنتج"}>{p.is_active?<FiEyeOff/>:<FiEye/>}</button><button onClick={()=>void removeProduct(p)} className="grid size-9 cursor-pointer place-items-center rounded-lg text-red-600 hover:bg-red-50" aria-label="حذف المنتج"><FiTrash2/></button></div></td></tr>)}</DataTable><Pagination page={page} count={count} onChange={setPage}/></> : <EmptyState title="مفيش منتجات مطابقة" description="جرّب تغيير البحث أو الفلاتر، أو أضف منتجًا جديدًا." action={<Link className={adminButton} href="/admin/dashboard/products/add"><FiPlus/>إضافة منتج</Link>}/>}</div>;
}

export function ProductEditor({ productId }: { productId?: string }) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [colors, setColors] = useState<ProductColor[]>([]);
  const [fields, setFields] = useState({ id: "", name: "", nameEn: "", categoryId: "", price: "", oldPrice: "", rating: "", discount: "", description: "", image: "", images: "", sizes: "", collections: "", stock: "", isActive: true });
  useEffect(() => {
    let mounted = true;
    Promise.all([fetch("/api/admin/categories",{cache:"no-store"}).then((r)=>r.json()),productId?fetch(`/api/admin/products/${encodeURIComponent(productId)}`,{cache:"no-store"}).then((r)=>r.json()):Promise.resolve(null)]).then(([categoryBody, productBody])=>{
      if (!mounted) return;
      if (categoryBody.error) throw new Error("تعذر تحميل الأقسام.");
      setCategories(categoryBody.data.map((c: Record<string,unknown>)=>({id:c.id as string,name_ar:c.name_ar as string,name_en:c.name_en as string})));
      const p=productBody?.data;
      if (productId && !p) throw new Error("المنتج غير موجود.");
      if(p) { setColors((p.colors??[]).map((color: ProductColor)=>({...color, images:color.images??(color.image?[color.image]:[])}))); setFields({id:p.id,name:p.name,nameEn:p.name_en??"",categoryId:p.category_id??"",price:String(p.price),oldPrice:p.old_price==null?"":String(p.old_price),rating:p.rating??"",discount:p.discount??"",description:p.description??"",image:p.image,images:(p.images??[]).join("\n"),sizes:(p.sizes??[]).join(", "),collections:(p.collections??[]).join(", "),stock:p.stock==null?"":String(p.stock),isActive:Boolean(p.is_active)}); }
    }).catch((e)=>{if(mounted)setError(errorMessage(e))}).finally(()=>{if(mounted)setLoading(false)});
    return ()=>{mounted=false};
  },[productId]);

  function update(key: keyof typeof fields, value: string | boolean) { setFields((current)=>({...current,[key]:value})); }
  function updateColor(index:number,key:keyof ProductColor,value:string){setColors(current=>current.map((color,i)=>i===index?{...color,[key]:key==="images"?value.split("\n").map(item=>item.trim()).filter(Boolean):value}:color))}
  async function upload(event: ChangeEvent<HTMLInputElement>, target: "image" | "images") {
    const files = Array.from(event.target.files ?? []); event.target.value=""; if(!files.length)return;
    try {
      for(const file of files){
        if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)) throw new Error("الصورة لازم تكون JPG أو PNG أو WebP أو AVIF.");
        if(file.size>5*1024*1024) throw new Error("حجم الصورة أكبر من 5 ميجابايت.");
      }
      const client=createClient();const uploaded:string[]=[];
      for(const file of files){const ext=file.name.split(".").pop()?.toLowerCase()??"jpg";const path=`products/${crypto.randomUUID()}.${ext}`;const {error:uploadError}=await client.storage.from("catalog-images").upload(path,file,{contentType:file.type,upsert:false});if(uploadError)throw uploadError;uploaded.push(client.storage.from("catalog-images").getPublicUrl(path).data.publicUrl)}
      if(target==="image")update("image",uploaded[0]);else update("images",[fields.images,...uploaded].filter(Boolean).join("\n"));toast.success("تم رفع الصورة");
    }catch(e){toast.error(errorMessage(e))}
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();setError("");setSaving(true);
    try {
      const id=productId??(fields.id.trim()||`product-${Date.now()}`);
      const body={id,name:fields.name.trim(),nameEn:fields.nameEn.trim()||undefined,categoryId:fields.categoryId||null,price:Number(fields.price),oldPrice:fields.oldPrice?Number(fields.oldPrice):null,rating:fields.rating.trim()||undefined,discount:fields.discount.trim()||undefined,description:fields.description,image:fields.image.trim(),images:fields.images.split("\n").map((v)=>v.trim()).filter(Boolean),sizes:fields.sizes.split(",").map((v)=>v.trim()).filter(Boolean),colors,collections:fields.collections.split(",").map((v)=>v.trim()).filter(Boolean),stock:fields.stock?Number(fields.stock):null,isActive:fields.isActive};
      const response=await fetch(productId?`/api/admin/products/${encodeURIComponent(productId)}`:"/api/admin/products",{method:productId?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const result=await response.json();if(!response.ok)throw new Error(result.error==="duplicate_product"?"معرّف المنتج مستخدم بالفعل.":result.error==="invalid_product"?"راجع الحقول وصيغة الألوان.":"تعذر حفظ المنتج.");toast.success(productId?"تم تحديث المنتج":"تمت إضافة المنتج");router.push("/admin/dashboard/products");router.refresh();
    }catch(e){setError(errorMessage(e))}finally{setSaving(false)}
  }

  if(loading)return <AdminLoading/>;
  return <div dir="rtl"><PageHeading title={productId?"تعديل المنتج":"إضافة منتج"} description="حدّث بيانات الكتالوج التي تظهر للعملاء في المتجر."/><form onSubmit={submit} className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-4 max-[950px]:grid-cols-1">
    <div className="grid min-w-0 gap-4"><section className={`${adminCard} grid min-w-0 gap-4`}><h3 className="font-extrabold">المعلومات الأساسية</h3><div className="grid min-w-0 grid-cols-2 gap-3 max-[600px]:grid-cols-1"><Field label="اسم المنتج بالعربية" value={fields.name} onChange={(v)=>update("name",v)} required/><Field label="اسم المنتج بالإنجليزية" value={fields.nameEn} onChange={(v)=>update("nameEn",v)}/>{!productId&&<Field label="معرّف المنتج" value={fields.id} onChange={(v)=>update("id",v)} dir="ltr" placeholder="يُنشأ تلقائيًا إن تُرك فارغًا"/>}<label className="grid min-w-0 gap-1.5 text-sm font-semibold">القسم<select className={`${adminInput} w-full min-w-0`} value={fields.categoryId} onChange={(e)=>update("categoryId",e.target.value)}><option value="">بدون قسم</option>{categories.map((c)=><option key={c.id} value={c.id}>{c.name_ar} / {c.name_en}</option>)}</select></label></div><label className="grid gap-1.5 text-sm font-semibold">الوصف<textarea className="min-h-28 rounded-xl border border-gray-200 p-3 text-sm font-normal leading-6 outline-none focus:border-gray-600" value={fields.description} onChange={(e)=>update("description",e.target.value)} maxLength={4000}/></label></section>
      <section className={`${adminCard} grid min-w-0 gap-4`}><h3 className="font-extrabold">السعر والمخزون</h3><div className="grid min-w-0 grid-cols-3 gap-3 max-[700px]:grid-cols-1"><Field label="السعر الحالي بالجنيه" type="number" value={fields.price} onChange={(v)=>update("price",v)} required min="0" step="0.01"/><Field label="السعر قبل الخصم" type="number" value={fields.oldPrice} onChange={(v)=>update("oldPrice",v)} min="0" step="0.01"/><Field label="الكمية بالمخزون" type="number" value={fields.stock} onChange={(v)=>update("stock",v)} min="0" placeholder="فارغ = غير متتبع"/></div><div className="grid min-w-0 grid-cols-4 gap-3 max-[700px]:grid-cols-2"><Field label="التقييم (اختياري)" value={fields.rating} onChange={(v)=>update("rating",v)} placeholder="4.8"/><Field label="نص الخصم (اختياري)" value={fields.discount} onChange={(v)=>update("discount",v)} placeholder="30%"/><Field label="المقاسات (افصل بفاصلة)" value={fields.sizes} onChange={(v)=>update("sizes",v)} placeholder="M, L, XL"/><Field label="Collections (افصل بفاصلة)" value={fields.collections} onChange={(v)=>update("collections",v)} placeholder="new, winter"/></div><div className="grid gap-3"><div className="flex items-center justify-between"><div><h4 className="text-sm font-bold">ألوان المنتج</h4><p className="mt-1 text-xs font-normal text-gray-500">أضف اللون والصورة، وسيتم حفظ البيانات تلقائيًا.</p></div><button type="button" onClick={()=>setColors(current=>[...current,{name:"",hex:"#111111",image:"",images:[]}])} className="rounded-lg bg-gray-950 px-3 py-2 text-xs font-bold text-white">+ إضافة لون</button></div>{colors.length===0&&<p className="rounded-xl border border-dashed p-4 text-center text-xs text-gray-500">لا توجد ألوان متعددة لهذا المنتج.</p>}{colors.map((color,index)=><div key={index} className="grid gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4"><div className="flex items-center justify-between"><b className="text-sm">{color.name||`لون ${index+1}`}</b><button type="button" onClick={()=>setColors(current=>current.filter((_,i)=>i!==index))} className="text-xs font-bold text-red-600">حذف اللون</button></div><div className="grid grid-cols-2 gap-3 max-[600px]:grid-cols-1"><Field label="اسم اللون" value={color.name} onChange={value=>updateColor(index,"name",value)} required/><label className="grid gap-1.5 text-sm font-semibold">درجة اللون<input type="color" value={color.hex||"#111111"} onChange={e=>updateColor(index,"hex",e.target.value)} className="h-10 w-full cursor-pointer rounded-lg border border-gray-200 bg-white p-1"/></label></div><Field label="رابط الصورة الرئيسية للون" value={color.image} onChange={value=>updateColor(index,"image",value)} dir="ltr" placeholder="ارفع الصورة من قسم صور المنتج ثم الصق الرابط"/><Field label="اسم المنتج لهذا اللون (اختياري)" value={color.productName??""} onChange={value=>updateColor(index,"productName",value)}/><label className="grid gap-1.5 text-xs font-semibold">روابط صور اللون، رابط في كل سطر<textarea dir="ltr" className="min-h-20 rounded-xl border border-gray-200 bg-white p-3 font-normal" value={color.images.join("\n")} onChange={e=>updateColor(index,"images",e.target.value)}/></label><label className="grid gap-1.5 text-xs font-semibold">وصف اللون (اختياري)<textarea className="min-h-16 rounded-xl border border-gray-200 bg-white p-3 font-normal" value={color.description??""} onChange={e=>updateColor(index,"description",e.target.value)}/></label></div>)}</div><label className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={fields.isActive} onChange={(e)=>update("isActive",e.target.checked)} className="size-4 accent-gray-950"/>عرض المنتج في المتجر</label></section></div>
    <div className="grid gap-4"><section className={`${adminCard} grid gap-4`}><h3 className="font-extrabold">صور المنتج</h3><label className="grid gap-1.5 text-xs font-bold">الصورة الرئيسية<input className={adminInput} value={fields.image} onChange={(e)=>update("image",e.target.value)} required placeholder="/products/image.jpg"/><span className="relative flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 text-xs font-semibold hover:bg-gray-50"><FiUploadCloud/>رفع صورة<input aria-label="رفع الصورة الرئيسية" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e)=>void upload(e,"image")} className="absolute inset-0 cursor-pointer opacity-0"/></span></label>{fields.image&&<div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100"><Image src={fields.image} alt="معاينة الصورة الرئيسية" fill unoptimized sizes="320px" className="object-contain p-3"/></div>}<label className="grid gap-1.5 text-xs font-bold">صور إضافية (رابط في كل سطر)<textarea className="min-h-24 rounded-xl border border-gray-200 p-3 font-normal outline-none focus:border-gray-600" value={fields.images} onChange={(e)=>update("images",e.target.value)} placeholder="/products/side.jpg"/><span className="relative flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 text-xs font-semibold hover:bg-gray-50"><FiUploadCloud/>رفع صور إضافية<input aria-label="رفع صور إضافية" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e)=>void upload(e,"images")} className="absolute inset-0 cursor-pointer opacity-0"/></span></label></section>{error&&<ErrorNotice message={error}/>}<button disabled={saving} className={`${adminButton} h-12 w-full`}>{saving?"جارٍ الحفظ...":productId?"حفظ التغييرات":"إضافة المنتج"}</button><Link className="flex h-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-sm font-semibold" href="/admin/dashboard/products">إلغاء والعودة</Link></div>
  </form></div>;
}

function Field({label,value,onChange,type="text",...props}:{label:string;value:string;onChange:(value:string)=>void;type?:string;dir?:"rtl"|"ltr";required?:boolean;min?:string;max?:string;step?:string;placeholder?:string}){return <label className="grid min-w-0 gap-1.5 text-sm font-semibold">{label}<input className={`${adminInput} w-full min-w-0`} dir={props.dir} type={type} value={value} onChange={(e)=>onChange(e.target.value)} required={props.required} min={props.min} max={props.max} step={props.step} placeholder={props.placeholder}/></label>}

function Pagination({page,count,onChange}:{page:number;count:number;onChange:(value:number)=>void}){const pages=Math.max(1,Math.ceil(count/20));return <div className="flex items-center justify-between py-4 text-xs text-gray-500"><span>{count?`عرض ${(page-1)*20+1}–${Math.min(page*20,count)} من ${count}`:""}</span><div className="flex gap-2"><button disabled={page<=1} onClick={()=>onChange(page-1)} className="rounded-lg border bg-white px-3 py-2 disabled:opacity-40">السابق</button><span className="py-2">{page} / {pages}</span><button disabled={page>=pages} onClick={()=>onChange(page+1)} className="rounded-lg border bg-white px-3 py-2 disabled:opacity-40">التالي</button></div></div>}

function errorMessage(error: unknown){return error instanceof Error?error.message:"حصل خطأ غير متوقع."}
