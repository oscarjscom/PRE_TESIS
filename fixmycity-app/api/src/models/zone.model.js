import { supabase } from "../config/supabase.js";

export const ZoneModel = {
  async findAll() {
    const { data, error } = await supabase
      .from("zone")
      .select("id, name, district_id, district(name)")
      .order("name", { ascending: true });
    if (error) throw error;
    return data.map(({ district, ...zone }) => ({ ...zone, district_name: district?.name ?? null }));
  },
};
