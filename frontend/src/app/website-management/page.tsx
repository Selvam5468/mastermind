"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Save, Plus, Trash2, Edit2, Check, X, RefreshCw,
  Image as ImageIcon, Video, MessageSquare, AlertCircle, LayoutTemplate
} from "lucide-react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function WebsiteManagement() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("general");
  
  // States
  const [settings, setSettings] = useState<any>(null);
  const [banners, setBanners] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);

  // Modals & UI States
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Form states for Settings
  const [settingsForm, setSettingsForm] = useState({
    gym_name: "", address: "", phone: "", email: "", google_maps_link: "",
    facebook_link: "", instagram_link: "", twitter_link: "",
    announcement_text: "", is_announcement_active: true, hero_video: ""
  });

  // Modal specific states
  const [bannerModal, setBannerModal] = useState(false);
  const [galleryModal, setGalleryModal] = useState(false);
  const [testimonialModal, setTestimonialModal] = useState(false);

  // Edit states (holds the ID of item being edited, null = create new)
  const [editingBannerId, setEditingBannerId] = useState<number | null>(null);
  const [editingGalleryId, setEditingGalleryId] = useState<number | null>(null);
  const [editingTestimonialId, setEditingTestimonialId] = useState<number | null>(null);

  // Default form states
  const defaultBannerForm = { title: "", subtitle: "", media_type: "Image", media_url: "", order: 0, is_active: true };
  const defaultGalleryForm = { title: "", media_type: "Image", media_url: "", order: 0, is_active: true };
  const defaultTestimonialForm = { member_name: "", role: "Member", review: "", rating: 5, profile_picture: "", is_active: true };

  // Item Forms
  const [bannerForm, setBannerForm] = useState<any>(defaultBannerForm);
  const [galleryForm, setGalleryForm] = useState<any>(defaultGalleryForm);
  const [testimonialForm, setTestimonialForm] = useState<any>(defaultTestimonialForm);

  const handleFileUpload = (e: any, setFormFunc: any, formState: any, fieldName: string) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormFunc({ ...formState, [fieldName]: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [settingsRes, bannersRes, galleryRes, testRes, enqRes] = await Promise.all([
        fetch("http://127.0.0.1:8000/api/website-settings/"),
        fetch("http://127.0.0.1:8000/api/website-banners/"),
        fetch("http://127.0.0.1:8000/api/website-gallery/"),
        fetch("http://127.0.0.1:8000/api/website-testimonials/"),
        fetch("http://127.0.0.1:8000/api/website-enquiries/")
      ]);

      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        if (settingsData.length > 0) {
          setSettings(settingsData[0]);
          setSettingsForm({
            gym_name: settingsData[0].gym_name || "",
            address: settingsData[0].address || "",
            phone: settingsData[0].phone || "",
            email: settingsData[0].email || "",
            google_maps_link: settingsData[0].google_maps_link || "",
            facebook_link: settingsData[0].facebook_link || "",
            instagram_link: settingsData[0].instagram_link || "",
            twitter_link: settingsData[0].twitter_link || "",
            announcement_text: settingsData[0].announcement_text || "",
            is_announcement_active: settingsData[0].is_announcement_active,
            hero_video: settingsData[0].hero_video || ""
          });
        }
      }

      if (bannersRes.ok) setBanners(await bannersRes.json());
      if (galleryRes.ok) setGallery(await galleryRes.json());
      if (testRes.ok) setTestimonials(await testRes.json());
      if (enqRes.ok) setEnquiries(await enqRes.json());

    } catch (error) {
      console.error("Failed to fetch website data:", error);
    }
    setLoading(false);
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      let url = "http://127.0.0.1:8000/api/website-settings/";
      let method = "POST";
      if (settings && settings.id) { url = `http://127.0.0.1:8000/api/website-settings/${settings.id}/`; method = "PUT"; }
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(settingsForm) });
      if (res.ok) { alert("Settings saved successfully!"); fetchData(); }
      else alert("Failed to save settings.");
    } catch (e) { console.error(e); alert("Error saving settings."); }
    setSaving(false);
  };

  // Generic save or update for banner, gallery, testimonial
  const saveOrUpdateItem = async (
    endpoint: string,
    formData: any,
    editingId: number | null,
    closeModal: () => void
  ) => {
    setSaving(true);
    try {
      const url = editingId
        ? `http://127.0.0.1:8000/api/${endpoint}/${editingId}/`
        : `http://127.0.0.1:8000/api/${endpoint}/`;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        alert(editingId ? "Updated successfully!" : "Saved successfully!");
        closeModal();
        fetchData();
      } else {
        const errorText = await res.text();
        alert("Failed to save: " + errorText);
      }
    } catch (e) { console.error(e); alert("Error saving."); }
    setSaving(false);
  };

  const deleteItem = async (endpoint: string, id: number) => {
    if (!confirm("Delete this item?")) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/${endpoint}/${id}/`, { method: "DELETE" });
      if (res.ok) { alert("Deleted!"); fetchData(); }
    } catch (e) { console.error(e); }
  };

  // Update enquiry status via PATCH
  const updateEnquiryStatus = async (id: number, newStatus: string) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/website-enquiries/${id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchData();
      else alert("Failed to update status.");
    } catch (e) { console.error(e); }
  };

  // Open modals for editing
  const openEditBanner = (banner: any) => {
    setBannerForm({ title: banner.title || "", subtitle: banner.subtitle || "", media_type: banner.media_type || "Image", media_url: banner.media_url || "", order: banner.order ?? 0, is_active: banner.is_active });
    setEditingBannerId(banner.id);
    setBannerModal(true);
  };
  const openEditGallery = (item: any) => {
    setGalleryForm({ title: item.title || "", media_type: item.media_type || "Image", media_url: item.media_url || "", order: item.order ?? 0, is_active: item.is_active });
    setEditingGalleryId(item.id);
    setGalleryModal(true);
  };
  const openEditTestimonial = (t: any) => {
    setTestimonialForm({ member_name: t.member_name || "", role: t.role || "Member", review: t.review || "", rating: t.rating ?? 5, profile_picture: t.profile_picture || "", is_active: t.is_active });
    setEditingTestimonialId(t.id);
    setTestimonialModal(true);
  };

  // Close modals and reset forms
  const closeBannerModal = () => { setBannerModal(false); setBannerForm(defaultBannerForm); setEditingBannerId(null); };
  const closeGalleryModal = () => { setGalleryModal(false); setGalleryForm(defaultGalleryForm); setEditingGalleryId(null); };
  const closeTestimonialModal = () => { setTestimonialModal(false); setTestimonialForm(defaultTestimonialForm); setEditingTestimonialId(null); };

  // UI rendering functions
  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wider">Location & Business Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Gym Name</label>
            <input 
              type="text" 
              value={settingsForm.gym_name} 
              onChange={e => setSettingsForm({...settingsForm, gym_name: e.target.value})}
              className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-[#38bdf8] focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Phone Number</label>
            <input 
              type="text" 
              value={settingsForm.phone} 
              onChange={e => setSettingsForm({...settingsForm, phone: e.target.value})}
              className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-[#38bdf8] focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Email Address</label>
            <input 
              type="email" 
              value={settingsForm.email} 
              onChange={e => setSettingsForm({...settingsForm, email: e.target.value})}
              className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-[#38bdf8] focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Full Address</label>
            <textarea 
              value={settingsForm.address} 
              onChange={e => setSettingsForm({...settingsForm, address: e.target.value})}
              className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-[#38bdf8] focus:outline-none transition-colors min-h-[100px]"
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Google Maps Link</label>
            <input 
              type="text" 
              value={settingsForm.google_maps_link} 
              onChange={e => setSettingsForm({...settingsForm, google_maps_link: e.target.value})}
              className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-[#38bdf8] focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-xs text-zinc-500 uppercase tracking-widest font-bold flex items-center gap-2"><Video className="w-4 h-4"/> Hero Background Video Upload</label>
            <div className="flex gap-4 items-center">
              <input
                type="file"
                accept="video/mp4,video/webm"
                onChange={e => handleFileUpload(e, setSettingsForm, settingsForm, 'hero_video')}
                className="w-full bg-black border border-zinc-800 rounded-xl p-2 text-white file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#38bdf8] file:text-black hover:file:bg-[#0ea5e9]"
              />
              {settingsForm.hero_video && settingsForm.hero_video.length > 50 && (
                <div className="text-xs text-[#38bdf8] font-bold shrink-0">Video Uploaded ✓</div>
              )}
            </div>
            <p className="text-[10px] text-zinc-500 mt-1">Upload an MP4 or WebM video to display on the public website landing page background.</p>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wider">Social Links & Announcements</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1">
            <label className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Facebook</label>
            <input 
              type="text" 
              value={settingsForm.facebook_link} 
              onChange={e => setSettingsForm({...settingsForm, facebook_link: e.target.value})}
              className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-[#38bdf8] focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Instagram</label>
            <input 
              type="text" 
              value={settingsForm.instagram_link} 
              onChange={e => setSettingsForm({...settingsForm, instagram_link: e.target.value})}
              className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-[#38bdf8] focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Twitter/X</label>
            <input 
              type="text" 
              value={settingsForm.twitter_link} 
              onChange={e => setSettingsForm({...settingsForm, twitter_link: e.target.value})}
              className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-[#38bdf8] focus:outline-none transition-colors"
            />
          </div>
          <div className="space-y-1 md:col-span-3">
            <label className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Marquee Moving Wordings (Comma-separated)</label>
            <input 
              type="text" 
              value={settingsForm.announcement_text} 
              onChange={e => setSettingsForm({...settingsForm, announcement_text: e.target.value})}
              className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-white focus:border-[#38bdf8] focus:outline-none transition-colors"
              placeholder="e.g. NO SHORTCUTS, BUILT NOT BORN, IGNITE THE SOUL"
            />
          </div>
          <div className="space-y-1 md:col-span-3 flex items-center gap-3">
            <input 
              type="checkbox" 
              checked={settingsForm.is_announcement_active}
              onChange={e => setSettingsForm({...settingsForm, is_announcement_active: e.target.checked})}
              className="w-5 h-5 accent-red-500 bg-zinc-900 border-zinc-700 rounded cursor-pointer"
              id="announcement_active"
            />
            <label htmlFor="announcement_active" className="text-sm font-bold text-white cursor-pointer uppercase tracking-widest">
              Show Announcement Marquee
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button 
          onClick={saveSettings}
          disabled={saving}
          className="bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-4 rounded-xl flex items-center gap-2 transition-all"
        >
          {saving ? "Saving..." : <><Save size={20} /> Save Settings</>}
        </button>
      </div>
    </div>
  );

  const renderBanners = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <div>
          <h3 className="text-xl font-bold text-white uppercase tracking-wider">Home (Website Images & Banners)</h3>
          <p className="text-xs text-zinc-500 uppercase tracking-widest mt-1">Upload Home background images and manage sliders</p>
        </div>
        <button onClick={() => { setBannerForm(defaultBannerForm); setEditingBannerId(null); setBannerModal(true); }} className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-xl flex items-center gap-2 text-xs uppercase tracking-widest transition-all">
          <Plus size={16} /> Add Banner
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {banners.map(b => (
          <div key={b.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden group">
            <div className="h-48 relative">
              {b.media_type === "Image" ? (
                <img src={b.media_url} alt={b.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
              ) : (
                <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-zinc-500"><Video size={48} /></div>
              )}
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEditBanner(b)} className="bg-blue-500 hover:bg-blue-600 p-2 rounded-lg text-white"><Edit2 size={16}/></button>
                <button onClick={() => deleteItem('website-banners', b.id)} className="bg-[#38bdf8] hover:bg-red-600 p-2 rounded-lg text-white"><Trash2 size={16}/></button>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-white font-bold text-lg">{b.title || "Untitled"}</h4>
              <p className="text-zinc-400 text-xs truncate mt-1">{b.subtitle}</p>
              <div className="mt-3 flex items-center justify-between text-[10px] text-zinc-500 uppercase font-bold tracking-widest">
                <span>Order: {b.order}</span>
                <span className={b.is_active ? "text-green-500" : "text-[#38bdf8]"}>{b.is_active ? "Active" : "Inactive"}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderGallery = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <div>
          <h3 className="text-xl font-bold text-white uppercase tracking-wider">Facilities & Equipment Media</h3>
          <p className="text-xs text-zinc-500 uppercase tracking-widest mt-1">Manage studio images and videos</p>
        </div>
        <button onClick={() => { setGalleryForm(defaultGalleryForm); setEditingGalleryId(null); setGalleryModal(true); }} className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-xl flex items-center gap-2 text-xs uppercase tracking-widest transition-all">
          <Plus size={16} /> Add Media
        </button>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {gallery.map(g => (
          <div key={g.id} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden group relative aspect-square">
            {g.media_type === "Image" ? (
              <img src={g.media_url} alt={g.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
            ) : (
              <div className="w-full h-full bg-zinc-800 flex flex-col items-center justify-center text-zinc-500 gap-2"><Video size={32} /></div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-between">
              <div className="flex justify-end gap-2">
                <button onClick={() => openEditGallery(g)} className="bg-blue-500/80 hover:bg-blue-500 p-2 rounded-lg text-white"><Edit2 size={14}/></button>
                <button onClick={() => deleteItem('website-gallery', g.id)} className="bg-[#38bdf8]/80 hover:bg-[#38bdf8] p-2 rounded-lg text-white"><Trash2 size={14}/></button>
              </div>
              <div>
                <p className="text-white text-xs font-bold truncate">{g.title || "Media"}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderTestimonials = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <div>
          <h3 className="text-xl font-bold text-white uppercase tracking-wider">Testimonials</h3>
          <p className="text-xs text-zinc-500 uppercase tracking-widest mt-1">Manage public reviews</p>
        </div>
        <button onClick={() => { setTestimonialForm(defaultTestimonialForm); setEditingTestimonialId(null); setTestimonialModal(true); }} className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-xl flex items-center gap-2 text-xs uppercase tracking-widest transition-all">
          <Plus size={16} /> Add Review
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {testimonials.map(t => (
          <div key={t.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 relative group">
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => openEditTestimonial(t)} className="text-blue-400 hover:text-blue-300"><Edit2 size={15}/></button>
              <button onClick={() => deleteItem('website-testimonials', t.id)} className="text-zinc-400 hover:text-[#38bdf8]"><Trash2 size={15}/></button>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-zinc-800 rounded-full flex items-center justify-center text-lg font-bold border border-zinc-700 overflow-hidden">
                {t.profile_picture ? <img src={t.profile_picture} className="w-full h-full object-cover" /> : t.member_name[0]}
              </div>
              <div>
                <h4 className="text-white font-bold">{t.member_name}</h4>
                <p className="text-zinc-500 text-xs uppercase">{t.role} • {t.rating} Stars</p>
              </div>
            </div>
            <p className="text-zinc-300 text-sm italic">"{t.review}"</p>
          </div>
        ))}
      </div>
    </div>
  );

  const statusColors: Record<string, string> = {
    New: "bg-[#38bdf8]/20 text-red-400 border border-[#38bdf8]/30",
    Read: "bg-blue-500/20 text-blue-400 border border-blue-500/30",
    Replied: "bg-green-500/20 text-green-400 border border-green-500/30",
    Closed: "bg-zinc-700 text-zinc-400"
  };

  const renderEnquiries = () => (
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-xl font-bold text-white uppercase tracking-wider mb-1">Get Started (Web Enquiries)</h3>
            <p className="text-xs text-zinc-500 uppercase tracking-widest">Manage incoming contacts from public site</p>
          </div>
          <button onClick={fetchData} className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-lg">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-400">
            <thead className="text-xs text-zinc-500 uppercase bg-zinc-800/50">
              <tr>
                <th className="px-4 py-3 rounded-l-lg">Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Subject / Message</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 rounded-r-lg">Action</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-zinc-500">No enquiries found</td></tr>
              ) : enquiries.map(e => (
                <tr key={e.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/20">
                  <td className="px-4 py-4 font-bold text-white">{e.full_name}</td>
                  <td className="px-4 py-4"><p className="font-medium">{e.mobile_number}</p><p className="text-xs text-zinc-500">{e.email}</p></td>
                  <td className="px-4 py-4 max-w-[280px]">
                    <p className="font-bold text-zinc-300 truncate">{e.subject}</p>
                    <p className="text-xs truncate text-zinc-500 mt-0.5">{e.message}</p>
                  </td>
                  <td className="px-4 py-4">
                    <select
                      value={e.status}
                      onChange={(ev) => updateEnquiryStatus(e.id, ev.target.value)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer border-0 focus:outline-none ${statusColors[e.status] || "bg-zinc-700 text-zinc-300"}`}
                    >
                      <option value="New">New</option>
                      <option value="Read">Read</option>
                      <option value="Replied">Replied</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </td>
                  <td className="px-4 py-4 text-xs text-zinc-500">{new Date(e.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td className="px-4 py-4">
                    <button onClick={() => deleteItem('website-enquiries', e.id)} className="text-zinc-400 hover:text-[#38bdf8] transition-colors"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#1f2229] admin-theme-bg flex flex-col font-sans select-none admin-theme-bg text-white">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 flex flex-col justify-start text-white">
      {/* Header */}
      <div className="mb-10 flex justify-between items-end border-b border-zinc-800 pb-6">
        <div className="flex items-center gap-4">
          <img src="/Logo.png" alt="Master Mind Logo" className="h-16 w-auto object-contain rounded-xl border border-zinc-800" />
          <div>
            <span className="text-[10px] text-[#38bdf8] font-bold tracking-[0.4em] uppercase block mb-1">
              MASTER MIND PUBLIC SITE OPERATING SYSTEM
            </span>
            <h1 className="text-3xl font-black uppercase tracking-wide text-zinc-100">Website <span className="text-[#38bdf8]">Management</span></h1>
            <p className="text-zinc-500 tracking-widest uppercase text-xs mt-2">Control public website content dynamically</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#38bdf8]"></div>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Tabs Navigation */}
          <div className="w-full lg:w-64 shrink-0 space-y-2">
            {[
              { id: 'general', label: 'Location & Setup', icon: LayoutTemplate },
              { id: 'banners', label: 'Home', icon: ImageIcon },
              { id: 'gallery', label: 'Facilities & Equipment', icon: Video },
              { id: 'testimonials', label: 'Testimonials', icon: MessageSquare },
              { id: 'enquiries', label: 'Get Started (Enquiries)', icon: AlertCircle }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl text-left text-sm uppercase tracking-widest font-bold transition-all ${
                  activeTab === tab.id 
                    ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.3)]' 
                    : 'bg-zinc-900/50 text-zinc-400 hover:bg-zinc-800 hover:text-white border border-transparent'
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'general' && renderGeneralSettings()}
                {activeTab === 'banners' && renderBanners()}
                {activeTab === 'gallery' && renderGallery()}
                {activeTab === 'testimonials' && renderTestimonials()}
                {activeTab === 'enquiries' && renderEnquiries()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* MODALS */}
      {/* Banner Modal */}
      {bannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold uppercase">{editingBannerId ? "Edit Banner" : "Add Banner"}</h2>
              <button onClick={closeBannerModal} className="text-zinc-500 hover:text-white"><X size={20}/></button>
            </div>
            <div className="space-y-4">
              <input type="text" placeholder="Title" value={bannerForm.title} onChange={e => setBannerForm({...bannerForm, title: e.target.value})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-white" />
              <input type="text" placeholder="Subtitle" value={bannerForm.subtitle} onChange={e => setBannerForm({...bannerForm, subtitle: e.target.value})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-white" />
              <div>
                <label className="text-xs text-zinc-500 uppercase font-bold block mb-2">Upload Image/Video</label>
                <input type="file" accept="image/*,video/*" onChange={e => handleFileUpload(e, setBannerForm, bannerForm, 'media_url')} className="w-full text-sm text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-[#38bdf8]/10 file:text-[#38bdf8] hover:file:bg-[#38bdf8]/20" />
                {bannerForm.media_url && <img src={bannerForm.media_url} className="mt-2 h-24 rounded-lg object-cover w-full" alt="Preview" />}
              </div>
              <input type="number" placeholder="Order" value={bannerForm.order} onChange={e => setBannerForm({...bannerForm, order: parseInt(e.target.value)})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-white" />
              <div className="flex items-center gap-3">
                <input type="checkbox" id="banner_active" checked={bannerForm.is_active} onChange={e => setBannerForm({...bannerForm, is_active: e.target.checked})} className="w-4 h-4 accent-red-500 cursor-pointer" />
                <label htmlFor="banner_active" className="text-sm text-white font-bold uppercase tracking-widest cursor-pointer">Active</label>
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={closeBannerModal} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-3 rounded-xl font-bold uppercase text-xs">Cancel</button>
                <button disabled={saving} onClick={() => saveOrUpdateItem('website-banners', bannerForm, editingBannerId, closeBannerModal)} className="flex-1 bg-red-600 hover:bg-red-700 py-3 rounded-xl font-bold uppercase text-xs">{saving ? "Saving..." : editingBannerId ? "Update" : "Save"}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Modal */}
      {galleryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold uppercase">{editingGalleryId ? "Edit Gallery Media" : "Add Gallery Media"}</h2>
              <button onClick={closeGalleryModal} className="text-zinc-500 hover:text-white"><X size={20}/></button>
            </div>
            <div className="space-y-4">
              <input type="text" placeholder="Title" value={galleryForm.title} onChange={e => setGalleryForm({...galleryForm, title: e.target.value})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-white" />
              <div>
                <label className="text-xs text-zinc-500 uppercase font-bold block mb-2">Upload Image/Video</label>
                <input type="file" accept="image/*,video/*" onChange={e => handleFileUpload(e, setGalleryForm, galleryForm, 'media_url')} className="w-full text-sm text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-[#38bdf8]/10 file:text-[#38bdf8] hover:file:bg-[#38bdf8]/20" />
                {galleryForm.media_url && <img src={galleryForm.media_url} className="mt-2 h-24 rounded-lg object-cover w-full" alt="Preview" />}
              </div>
              <input type="number" placeholder="Order" value={galleryForm.order} onChange={e => setGalleryForm({...galleryForm, order: parseInt(e.target.value)})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-white" />
              <div className="flex items-center gap-3">
                <input type="checkbox" id="gallery_active" checked={galleryForm.is_active} onChange={e => setGalleryForm({...galleryForm, is_active: e.target.checked})} className="w-4 h-4 accent-red-500 cursor-pointer" />
                <label htmlFor="gallery_active" className="text-sm text-white font-bold uppercase tracking-widest cursor-pointer">Active</label>
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={closeGalleryModal} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-3 rounded-xl font-bold uppercase text-xs">Cancel</button>
                <button disabled={saving} onClick={() => saveOrUpdateItem('website-gallery', galleryForm, editingGalleryId, closeGalleryModal)} className="flex-1 bg-red-600 hover:bg-red-700 py-3 rounded-xl font-bold uppercase text-xs">{saving ? "Saving..." : editingGalleryId ? "Update" : "Save"}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Testimonial Modal */}
      {testimonialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold uppercase">{editingTestimonialId ? "Edit Testimonial" : "Add Testimonial"}</h2>
              <button onClick={closeTestimonialModal} className="text-zinc-500 hover:text-white"><X size={20}/></button>
            </div>
            <div className="space-y-4">
              <input type="text" placeholder="Member Name" value={testimonialForm.member_name} onChange={e => setTestimonialForm({...testimonialForm, member_name: e.target.value})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-white" />
              <input type="text" placeholder="Role (e.g. Member, Athlete)" value={testimonialForm.role} onChange={e => setTestimonialForm({...testimonialForm, role: e.target.value})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-white" />
              <textarea placeholder="Review text" value={testimonialForm.review} onChange={e => setTestimonialForm({...testimonialForm, review: e.target.value})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-white min-h-[100px]" />
              <div>
                <label className="text-xs text-zinc-500 uppercase font-bold block mb-2">Rating (1–5)</label>
                <input type="number" min={1} max={5} value={testimonialForm.rating} onChange={e => setTestimonialForm({...testimonialForm, rating: parseInt(e.target.value)})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-white" />
              </div>
              <div>
                <label className="text-xs text-zinc-500 uppercase font-bold block mb-2">Profile Picture (Optional)</label>
                <input type="file" accept="image/*" onChange={e => handleFileUpload(e, setTestimonialForm, testimonialForm, 'profile_picture')} className="w-full text-sm text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-[#38bdf8]/10 file:text-[#38bdf8] hover:file:bg-[#38bdf8]/20" />
                {testimonialForm.profile_picture && <img src={testimonialForm.profile_picture} className="mt-2 h-16 w-16 rounded-full object-cover" alt="Preview" />}
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="test_active" checked={testimonialForm.is_active} onChange={e => setTestimonialForm({...testimonialForm, is_active: e.target.checked})} className="w-4 h-4 accent-red-500 cursor-pointer" />
                <label htmlFor="test_active" className="text-sm text-white font-bold uppercase tracking-widest cursor-pointer">Active (visible on public site)</label>
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={closeTestimonialModal} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-3 rounded-xl font-bold uppercase text-xs">Cancel</button>
                <button disabled={saving} onClick={() => saveOrUpdateItem('website-testimonials', testimonialForm, editingTestimonialId, closeTestimonialModal)} className="flex-1 bg-red-600 hover:bg-red-700 py-3 rounded-xl font-bold uppercase text-xs">{saving ? "Saving..." : editingTestimonialId ? "Update" : "Save"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
      </main>
    </div>
  );
}
