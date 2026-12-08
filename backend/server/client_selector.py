"""
Random client selection baseline (US-12, SBFLT-20).

Every eligible client has the same chance of being picked. Capability score
is deliberately ignored, so this can be compared with resource-aware selection.
"""
import random
from typing import List, Optional, Sequence


def select_random_clients(
    client_ids: Sequence[str],
    count: int,
    seed: Optional[object] = None,
) -> List[str]:
    """
    Pick `count` different clients uniformly at random.

    If `count` is larger than the number of clients, all of them are returned.
    The same seed and the same clients always give the same selection.
    """
    if count < 0:
        raise ValueError("count must be 0 or more")

    # Remove duplicates and sort, so input order cannot change the result
    pool = sorted(set(client_ids))
    rng = random.Random(None if seed is None else str(seed))
    return rng.sample(pool, min(count, len(pool)))