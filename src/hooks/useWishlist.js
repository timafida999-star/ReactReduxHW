import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { wishlistLoaded, wishlistToggled } from '../features/wishlist/wishlistSlice';
import { selectIsInWishlist, selectWishlistCount } from '../features/wishlist/wishlistSelectors';
import { loadWishlist } from '../services/storage';

export function useWishlistSync() {
  const dispatch = useDispatch();
  const { user, loading } = useAuth();
  const owner = loading ? undefined : (user?.uid ?? null);

  useEffect(() => {
    dispatch(wishlistLoaded({ owner, ids: owner ? loadWishlist(owner) : [] }));
  }, [dispatch, owner]);
}

export function useWishlistItem(id) {
  const dispatch = useDispatch();
  const inWishlist = useSelector((state) => selectIsInWishlist(state, id));
  const toggle = useCallback(() => dispatch(wishlistToggled(id)), [dispatch, id]);
  return { inWishlist, toggle };
}

export function useWishlistCount() {
  return useSelector(selectWishlistCount);
}
