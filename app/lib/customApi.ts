import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { axiosdata } from "@utils/axiosUrl"

interface Config {
  page?: string
  limit?: number
  location?: string
  minPrice?: string
  maxPrice?: string
  beds?: string
  baths?: string
  toilets?: string
  school?: string
  enabled?: boolean
  id?: string
  search?: string
  listingId?: string
  agentName?: string
  status?: string
  category?: "" | "student" | "residential"
  requestType?: string
  requester?: string
  agent?: string
  date?: any
  views?: string
  isBookmarked?: string
  isAdmin?: boolean
  isPendingSpecific?: boolean
}
type GetChatsProps = {
  conversationId?: string | null
  limit?: number
  enabled?: boolean
  senderId?: string | null
  receiverId?: string | null
}
type GetConversationsProps = {
  userId?: string
  limit?: number
  enabled?: boolean
  filter?: "all" | "read" | "unread" | "pinned"
}

export const setParams = (params: Record<string, unknown>): URLSearchParams => {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return

    if (Array.isArray(value)) {
      value.forEach((item) => searchParams.append(key, String(item)))
      return
    }

    searchParams.set(key, String(value))
  })

  return searchParams
}

// Users
export const useGetUsers = ({ page, limit, search }: Config) => {
  const getUsers = async (page: string) => {
    const res = await axiosdata.value.get(`/api/users?limit=${limit}&page=${page}&search=${search}`)
    return res.data
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ["users", page, search],
    queryFn: () => getUsers(page ?? "1"),
  })

  return { data, isLoading, isError }
}

export const useGetUser = ({ id, enabled }: Config) => {
  const getUser = async () => {
    const res = await axiosdata.value.get(`/api/users/${id}`)
    return res.data
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ["user", id],
    queryFn: () => getUser(),
    enabled,
  })

  return { data, isLoading, isError }
}

// Listings
export const useGetListings = ({
  page,
  limit,
  location = "",
  school = "",
  minPrice = "",
  maxPrice = "",
  beds = "",
  baths = "",
  toilets = "",
  status = "",
  category = "",
}: Config) => {
  const getListings = async (page: string) => {
    const params = setParams({
      limit,
      page,
      location,
      school,
      minPrice,
      maxPrice,
      beds,
      baths,
      toilets,
      status,
      category,
    })
    const res = await axiosdata.value.get(`/api/listings?${params.toString()}`)

    return res.data
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "listings",
      page,
      limit,
      location,
      school,
      minPrice,
      maxPrice,
      beds,
      baths,
      toilets,
      status,
      category,
    ],
    queryFn: () => getListings(page ?? "1"),
  })

  return { data, isLoading, isError }
}

export const useSearchListings = ({
  page,
  limit,
  agentName = "",
  search,
  status = "",
  isAdmin = false,
  isPendingSpecific = false,
  enabled = true,
}: Config) => {
  const getListings = async (page: string) => {
    const params = setParams({
      search,
      agentName,
      status,
      isAdmin,
      isPending: isPendingSpecific,
    })
    const res = await axiosdata.value.get(`/api/listings/search?${params.toString()}`)
    return res.data
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: !enabled
      ? []
      : ["searchListings", { page, limit, search, agentName, isPendingSpecific }],
    queryFn: () => getListings(page ?? "1"),
    enabled: enabled,
  })

  return { data, isLoading, isError }
}

export const useAISearchListing = ({
  query,
  page = "1",
  limit,
  enabled = true,
}: {
  query: string
  page?: string
  limit: number
  enabled?: boolean
}) => {
  const searchListings = async () => {
    const res = await axiosdata.value.post("/api/ai/search", {
      query: query.trim(),
      page,
      limit,
    })

    return res.data
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ["aiSearchListings", { query, page, limit }],
    queryFn: searchListings,
    enabled: enabled && !!query.trim(),
  })

  return { data, isLoading, isError }
}

export const useGetSingleListing = (listingId: string | null, agent = false) => {
  const getListing = async () => {
    const url = agent ? `/api/listings/${listingId}?agent=${agent}` : `/api/listings/${listingId}`
    const res = await axiosdata.value.get(url)
    return res.data
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ["listing", { listingId }],
    queryFn: () => getListing(),
    enabled: !!listingId,
  })

  return { data, isLoading, isError }
}

export const useGetPopularListings = () => {
  const fetchPopularListings = async () => {
    const res = await axiosdata.value.get("/api/listings/popular")
    return res.data
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ["popularListingsThisWeek"],
    queryFn: () => fetchPopularListings(),
  })

  return { data, isLoading }
}

export const useGetFeaturedListings = () => {
  const fetchFeaturedListings = async () => {
    const res = await axiosdata.value.get("/api/listings/featured")
    return res.data
  }
  const { data, isLoading, isError } = useQuery({
    queryKey: ["featuredListings"],
    queryFn: () => fetchFeaturedListings(),
  })
  return { data, isLoading, isError }
}

export const useGetAppointments = ({ page, limit }: Config) => {
  const getAppointment = async () => {
    const res = await axiosdata.value.get(`/api/listings/appointment?page=${page}&limit=${limit}`)
    return res.data
  }
  const { data, isLoading, isError } = useQuery({
    queryKey: ["appointments", page],
    queryFn: () => getAppointment(),
  })

  return { data, isLoading }
}

export const useGetAppointmentsInfinite = ({ limit }: Config) => {
  const getAppointments = async (page: number) => {
    const res = await axiosdata.value.get(`/api/listings/appointment?page=${page}&limit=${limit}`)
    return res.data
  }
  return useInfiniteQuery({
    queryKey: ["appointments", "infinite"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getAppointments(pageParam),
    getNextPageParam: (lastPage) => {
      if (!lastPage?.cursor || lastPage.cursor >= lastPage.numOfPages) return undefined
      return lastPage.cursor + 1
    },
  })
}
export const useGetWishLists = ({ limit }: Config) => {
  const getWishLists = async (page: string) => {
    const res = await axiosdata.value.get(`/api/listings/wishlists?page=${page}&limit=${limit}`)
    return res.data
  }
  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage, isError } =
    useInfiniteQuery({
      queryKey: ["wishlists"],
      initialPageParam: 1,
      getNextPageParam: (prevData: any) => {
        return prevData?.cursor && prevData?.cursor !== prevData.numOfPages
          ? prevData.cursor + 1
          : undefined
      },
      queryFn: ({ pageParam = 1 }) => getWishLists(String(pageParam)),
    })

  return { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage }
}

export const useGetReported = ({ limit }: Config) => {
  const getReported = async (page: string) => {
    const res = await axiosdata.value.get(`/api/listings/reported?page=${page}&limit=${limit}`)
    return res.data
  }
  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage, isError } =
    useInfiniteQuery({
      queryKey: ["reported"],
      initialPageParam: 1,
      getNextPageParam: (prevData: any) => {
        return prevData?.cursor && prevData?.cursor !== prevData.numOfPages
          ? prevData.cursor + 1
          : undefined
      },
      queryFn: ({ pageParam = 1 }) => getReported(String(pageParam)),
    })

  return { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage }
}

// Agents
export const useGetAgentListings = ({
  id,
  page,
  limit,
  location,
  school,
  status,
  date = "",
  views = "",
  enabled = false,
}: Config) => {
  const getListings = async (page: string) => {
    const res = await axiosdata.value.get(
      `/api/agent/listings?id=${id}&limit=${limit}&page=${page}&school=${school}&location=${location}&status=${status}&date=${date}&views=${views}`,
    )
    return res.data
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ["agentListings", page, location, school, date, views, status],
    queryFn: () => getListings(page ?? "1"),
    enabled,
  })

  return { data, isLoading, isError }
}

export const useGetAgentListingsInfinite = ({
  id,
  page,
  limit,
  location,
  school,
  enabled = false,
}: Config) => {
  const getListings = async (page: string) => {
    const params = setParams({
      id,
      limit,
      page,
      school,
      location,
    })
    const res = await axiosdata.value.get(`/api/agent/listings?${params.toString()}`)
    return res.data
  }

  const { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["agentListings", page, location, school, id],
      initialPageParam: 1,
      getNextPageParam: (prevData: any) => {
        return prevData?.cursor && prevData?.cursor !== prevData.numOfPages
          ? prevData.cursor + 1
          : undefined
      },
      queryFn: ({ pageParam = 1 }) => getListings(String(pageParam)),
      enabled,
    })

  return { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage }
}

export const useGetAgentPayments = ({
  userId,
  enabled,
}: {
  userId?: string
  enabled?: boolean
}) => {
  const getPayments = async () => {
    const res = await axiosdata.value.get(`/api/payments/agent?userId=${userId}`)
    return res.data
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ["agent-payments"],
    queryFn: () => getPayments(),
    enabled,
  })
  return { data, isLoading, isError }
}

export const useGetAgentsInSchoolFocus = ({ school, limit = 10 }: Config) => {
  const getAgents = async (page: string) => {
    const res = await axiosdata.value.get(
      `/api/listings/agents?school=${school}&limit=${limit}&page=${page}`,
    )
    return res.data
  }

  const { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["agents", school],
      initialPageParam: 1,
      getNextPageParam: (prevData: any) => {
        return prevData?.cursor && prevData?.cursor !== prevData.numOfPages
          ? prevData.cursor + 1
          : undefined
      },
      queryFn: ({ pageParam = 1 }) => getAgents(String(pageParam)),
    })

  return { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage }
}

// Miscellaneous
export const useGetNotifications = ({ limit }: Config) => {
  const getNotifications = async (page: string) => {
    const res = await axiosdata.value.get(`/api/notifications?limit=${limit}&page=${page}`)
    return res.data
  }

  const { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["notifications"],
      initialPageParam: 1,
      getNextPageParam: (prevData: any) => {
        return prevData?.cursor && prevData?.cursor !== prevData.numOfPages
          ? prevData.cursor + 1
          : undefined
      },
      queryFn: ({ pageParam = 1 }) => getNotifications(String(pageParam)),
    })

  return { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage }
}

export const useGetComments = ({ listingId, limit = 10 }: Config) => {
  const getComments = async (page: string) => {
    const res = await axiosdata.value.get(
      `/api/listings/comments?listingId=${listingId}&limit=${limit}&page=${page}`,
    )
    return res.data
  }

  const { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["comments", listingId],
      initialPageParam: 1,
      getNextPageParam: (prevData: any) => {
        return prevData?.cursor && prevData?.cursor !== prevData.numOfPages
          ? prevData.cursor + 1
          : undefined
      },
      queryFn: ({ pageParam = 1 }) => getComments(String(pageParam)),
    })

  return { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage }
}

export const useGetSchools = ({ search }: { search: string }) => {
  const getSchools = async (page: string) => {
    const res = await axiosdata.value.get(
      `/api/schools?page=${page}&limit=10&fullname=${search}&shortname=${search}`,
    )
    return res.data
  }
  const { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["schools", search],
      initialPageParam: 1,
      getNextPageParam: (prevData: any) => {
        return prevData?.cursor && prevData?.cursor !== prevData.numOfPages
          ? prevData.cursor + 1
          : undefined
      },
      queryFn: ({ pageParam = 1 }) => getSchools(String(pageParam)),
    })
  return { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage }
}

// Requests
export const useGetRequests = ({
  limit,
  requestType = "",
  school = "",
  requester = "",
  enabled = false,
  agent = "",
  status = "",
  listingId = "",
  isBookmarked = "",
}: Config) => {
  const getRequests = async (page: string) => {
    const res = await axiosdata.value.get(
      `/api/requests?page=${page}&limit=${limit}&status=${status}&requestType=${requestType}&school=${school}&currentUser=${requester}&agent=${agent}&listing=${listingId}&isBookmarked=${isBookmarked}`,
    )
    return res.data
  }

  const { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["requests", school, requestType, requester, status, listingId],
      initialPageParam: 1,
      getNextPageParam: (prevData: any) => {
        return prevData?.cursor && prevData?.cursor !== prevData.numOfPages
          ? prevData.cursor + 1
          : undefined
      },
      queryFn: ({ pageParam = 1 }) => getRequests(String(pageParam)),
      enabled,
    })

  return { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage }
}

// Residents
export const useGetInhabitants = ({ listingId, agent = "", limit = 10, search = "" }: Config) => {
  const getInhabitants = async (page: string) => {
    const res = await axiosdata.value.get(
      `/api/listings/inhabitants?listingId=${listingId}&limit=${limit}&page=${page}&agent=${agent}&search=${search}`,
    )
    return res.data
  }
  const { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["inhabitants", listingId, agent, search],
      initialPageParam: 1,
      getNextPageParam: (prevData: any) => {
        return prevData?.cursor && prevData?.cursor !== prevData.numOfPages
          ? prevData.cursor + 1
          : undefined
      },
      queryFn: ({ pageParam = 1 }) => getInhabitants(String(pageParam)),
    })

  return { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage }
}

// Chats

export const useGetChats = ({
  senderId,
  receiverId,
  limit = 30,
  enabled = true,
}: GetChatsProps) => {
  const { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["chats", senderId, receiverId],

      enabled: enabled && !!senderId && !!receiverId,

      initialPageParam: 1,

      queryFn: async ({ pageParam }) => {
        const params = new URLSearchParams({
          page: pageParam.toString(),
          limit: limit.toString(),
          senderId: senderId!,
          receiverId: receiverId!,
        })

        const res = await axiosdata.value.get(`/api/chats?${params}`)

        return res.data
      },

      getNextPageParam: (lastPage) => {
        if (lastPage.cursor >= lastPage.numOfPages) {
          return undefined
        }

        return lastPage.cursor + 1
      },
    })
  return { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage }
}

// export const useGetChats = ({
//   senderId,
//   receiverId,
//   limit = 30,
//   enabled = true,
// }: GetChatsProps) => {
//   const {
//     data,
//     isLoading,
//     isError,
//     isFetchingNextPage,
//     isFetchingPreviousPage,
//     fetchNextPage,
//     fetchPreviousPage,
//     hasNextPage,
//     hasPreviousPage,
//   } = useInfiniteQuery({
//     queryKey: ["chats", senderId, receiverId],

//     enabled: enabled && !!senderId && !!receiverId,

//     initialPageParam: {
//       before: null,
//       after: null,
//     },

//     queryFn: async ({ pageParam }) => {
//       const params = new URLSearchParams({
//         senderId: senderId!,
//         receiverId: receiverId!,
//         limit: limit.toString(),
//       })

//       if (pageParam.before) {
//         params.append("before", pageParam.before)
//       }

//       if (pageParam.after) {
//         params.append("after", pageParam.after)
//       }

//       const res = await axiosdata.value.get(`/api/chats?${params}`)

//       return res.data
//     },

//     // Older messages
//     getNextPageParam: (lastPage) => {
//       return lastPage.prevCursor
//         ? { before: lastPage.prevCursor, after: null }
//         : undefined
//     },

//     // Newer messages
//     getPreviousPageParam: (firstPage) => {
//       return firstPage.nextCursor
//         ? { before: null, after: firstPage.nextCursor }
//         : undefined
//     },
//   })

//   return {
//     data,
//     isLoading,
//     isError,
//     isFetchingNextPage,
//     isFetchingPreviousPage,
//     fetchNextPage,
//     fetchPreviousPage,
//     hasNextPage,
//     hasPreviousPage,
//   }
// }

export const useGetConversations = ({
  userId,
  limit = 10,
  enabled = true,
  filter = "all",
}: GetConversationsProps) => {
  const { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["conversations", userId, filter],

      enabled: enabled && !!userId,

      initialPageParam: 1,

      queryFn: async ({ pageParam }) => {
        const params = new URLSearchParams({
          senderId: userId!,
          filter,
          page: pageParam.toString(),
          limit: limit.toString(),
        })

        const res = await axiosdata.value.get(`/api/conversations?${params}`)

        return res.data
      },

      getNextPageParam: (lastPage) => {
        if (lastPage.cursor >= lastPage.numOfPages) {
          return undefined
        }

        return lastPage.cursor + 1
      },
    })
  return { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage }
}

export const useGetUnreadCount = () => {
  const { data } = useQuery({
    queryKey: ["unreadCount"],
    queryFn: async () => {
      const { data } = await axiosdata.value.get(`/api/chats/unread`)
      return data
    },
  })
  return { unreadCount: data?.unread || 0 }
}

export const useReadChat = () => {
  const queryClient = useQueryClient()

  const mutateRead = useMutation({
    mutationFn: async ({ userId, conversationId }: { userId: string; conversationId: string }) => {
      const { data } = await axiosdata.value.patch("/api/chats/read", {
        userId,
        conversationId,
      })

      return data
    },

    // onSuccess: (_, variables:any) => {
    //   queryClient.invalidateQueries({
    //     queryKey: ["chats"],
    //   })

    //   queryClient.invalidateQueries({
    //     queryKey: ["conversations", variables.userId],
    //   })

    //   queryClient.invalidateQueries({
    //     queryKey: ["unread", variables.userId],
    //   })

    //   queryClient.invalidateQueries({
    //     queryKey: [
    //       "unread",
    //       variables.userId,
    //       variables.conversationId,
    //     ],
    //   })
    // },
  })

  return mutateRead
}
