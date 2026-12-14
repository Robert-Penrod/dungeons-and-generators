import CardGrid from "@/components/CardGrid";
import type { ContentData } from "@/features/lib/parseContent";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";
import { FaBookmark } from "react-icons/fa6";

const CollectionPage = () => {
    const [collectionData, setCollectionData] = useState<ContentData[]>([]);

    useEffect(() => {
        const fetchCollectionData = async () => {
            // Get UserData
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (user == null) return;

            // Get Saved Card Data
            const { data, error } = await supabase
                .from("Cards")
                .select()
                .eq("user_id", user.id);

            if (error) {
                console.error(error);
            } else {
                const mappedData: ContentData[] = data.map((row) => ({
                    name: row.title,
                    description: row.content,
                    iconString: "",
                    uuid: row.id,
                }));
                setCollectionData(mappedData);
                console.log(mappedData);
            }
        };
        fetchCollectionData();
    }, []);

    return <CardGrid header={<FaBookmark />} data={collectionData} />;
};

export default CollectionPage;
