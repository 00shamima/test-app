import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

function canSee(visibility, user, isAdmin, isSuperAdmin, isEmployeeOrAbove) {
  if (!visibility) visibility = "PUBLIC";
  
  switch (visibility) {
    case "PUBLIC":
      return true;
    
    case "MEMBERS_ONLY":
      return !!user;
    
    case "EMPLOYEES_ONLY":
      return !!user && isEmployeeOrAbove();
    
    case "ADMINS_ONLY":
      return !!user && (isAdmin() || isSuperAdmin());
    
    default:
      return true;
  }
}


export function usePublicData() {
  const { user, isAdmin, isSuperAdmin, isEmployeeOrAbove, token } = useAuth();

  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      
      try {
        const authToken = token || localStorage.getItem("token");
        const headers = authToken 
          ? { Authorization: `Bearer ${authToken}` }
          : {};

        
        const [servicesRes, productsRes, galleryRes] = await Promise.all([
          fetch("/api/services/all", { headers }),
          fetch("/api/products/all", { headers }),
          fetch("/api/gallery?limit=100&sortBy=createdAt&sortDir=desc", { headers }),
        ]);

        // Handle services
        if (servicesRes.ok) {
          const data = await servicesRes.json();
          setServices(Array.isArray(data.services) ? data.services : []);
        } else {
          console.error("Failed to fetch services:", servicesRes.status);
          setServices([]);
        }

        if (productsRes.ok) {
          const data = await productsRes.json();
          setProducts(Array.isArray(data.products) ? data.products : []);
        } else {
          console.error("Failed to fetch products:", productsRes.status);
          setProducts([]);
        }

        
        if (galleryRes.ok) {
          const data = await galleryRes.json();
          setContents(Array.isArray(data.contents) ? data.contents : []);
        } else {
          console.error("Failed to fetch gallery:", galleryRes.status);
          setContents([]);
        }
      } catch (err) {
        console.error("Error loading public data:", err);
        setError(err.message);
        setServices([]);
        setProducts([]);
        setContents([]);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [token, user]);

  const see = (visibility) => 
    canSee(visibility, user, isAdmin, isSuperAdmin, isEmployeeOrAbove);

  const visibleServices = services.filter(
    s => s.isActive && see(s.visibility || "PUBLIC")
  );
  
  const visibleProducts = products.filter(
    p => p.isActive && see(p.visibility || "PUBLIC")
  );
  
  const visibleContents = contents.filter(
    c => see(c.visibility || "PUBLIC")
  );

  return {
    services,
    products,
    contents,
    
    visibleServices,
    visibleProducts,
    visibleContents,
    
    // State
    loading,
    error,
    
    canSeeItem: see,
  };
}

export default usePublicData;