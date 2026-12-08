"""Tests for the random client selection baseline (US-12, SBFLT-20)."""
import os
import sys
from collections import Counter

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from server.client_selector import select_random_clients

CLIENTS = [f"client-{i}" for i in range(10)]


def test_selects_requested_number_without_duplicates():
    chosen = select_random_clients(CLIENTS, 3, seed=1)
    assert len(chosen) == 3
    assert len(set(chosen)) == 3
    assert set(chosen) <= set(CLIENTS)


def test_returns_everyone_when_count_is_too_large():
    assert sorted(select_random_clients(CLIENTS, 50)) == sorted(CLIENTS)


def test_empty_pool_and_zero_count():
    assert select_random_clients([], 3) == []
    assert select_random_clients(CLIENTS, 0) == []


def test_negative_count_is_rejected():
    with pytest.raises(ValueError):
        select_random_clients(CLIENTS, -1)


def test_same_seed_gives_same_result_in_any_input_order():
    first = select_random_clients(CLIENTS, 4, seed=7)
    second = select_random_clients(list(reversed(CLIENTS)), 4, seed=7)
    assert first == second


def test_selection_frequency_is_approximately_uniform():
    rounds, per_round = 10_000, 3
    counts = Counter()
    for r in range(rounds):
        counts.update(select_random_clients(CLIENTS, per_round, seed=f"42-{r}"))

    expected = rounds * per_round / len(CLIENTS)  # 3000 per client
    assert set(counts) == set(CLIENTS)
    for client, n in counts.items():
        assert abs(n - expected) / expected < 0.05, f"{client} was picked {n} times"