/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface DsAttribute {
  id?: number;
  name?: string;
}

export interface DsAttributeInput {
  name: string;
  value: string;
}

export interface DsAttributeValue {
  attribute?: DsAttribute;
  id?: number;
  value?: string;
}

export interface DsLikeRequest {
  value: 0 | 1;
}

export interface DsLoginResponse {
  accessToken?: string;
  /** @example 3600 */
  expiresIn?: number;
  /** @example "ivanov" */
  login?: string;
  /** @example "Bearer" */
  tokenType?: string;
}

export interface DsPublishUtilityRequest {
  attributes?: DsAttributeInput[];
  consumptionNorm: number;
  description?: string;
  measurementUnit: string;
  tariffRate: number;
}

export interface DsRegisterRequest {
  /** @example "ivanov" */
  login?: string;
  /** @example "secret" */
  password?: string;
}

export interface DsUser {
  id?: number;
  isModerator?: boolean;
  login?: string;
}

export interface DsUtility {
  attributes?: DsAttributeValue[];
  /** поле по теме */
  consumptionNorm?: number;
  createdAt?: string;
  description?: string;
  id?: number;
  imageUrl?: string;
  /**
   * Единица измерения обязательна, но формат создания черновика не
   * меняется: при создании записывается пустая строка, реальное значение
   * приходит при публикации.
   */
  measurementUnit?: string;
  name?: string;
  /** дата формирования (публикации) */
  publishedAt?: string;
  status?: string;
  tariffRate?: number;
  videoUrl?: string;
}

export interface DsUtilityFeedItem {
  attributes?: DsAttributeValue[];
  /** поле по теме */
  consumptionNorm?: number;
  createdAt?: string;
  description?: string;
  id?: number;
  imageUrl?: string;
  liked?: number;
  likesCount?: number;
  /**
   * Единица измерения обязательна, но формат создания черновика не
   * меняется: при создании записывается пустая строка, реальное значение
   * приходит при публикации.
   */
  measurementUnit?: string;
  name?: string;
  /** дата формирования (публикации) */
  publishedAt?: string;
  status?: string;
  tariffRate?: number;
  videoUrl?: string;
}

export interface DsUtilityLikeResponse {
  liked?: number;
  likesCount?: number;
}

export interface DsUtilityListItem {
  attributes?: DsAttributeValue[];
  /** поле по теме */
  consumptionNorm?: number;
  createdAt?: string;
  description?: string;
  id?: number;
  imageUrl?: string;
  isMine?: number;
  likesCount?: number;
  /**
   * Единица измерения обязательна, но формат создания черновика не
   * меняется: при создании записывается пустая строка, реальное значение
   * приходит при публикации.
   */
  measurementUnit?: string;
  name?: string;
  /** дата формирования (публикации) */
  publishedAt?: string;
  status?: string;
  tariffRate?: number;
  videoUrl?: string;
}

export interface HandlerErrorResponse {
  /** @example "услуга не найдена" */
  error?: string;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "http://localhost:8090/api",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title Utilities API — квитанция по квартплате
 * @version 1.0
 * @baseUrl http://localhost:8090/api
 * @contact
 *
 * Веб-сервис коммунальных услуг: список и лента услуг, черновик, публикация, лайки, регистрация и JWT-аутентификация.
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  users = {
    /**
     * @description Проверяет логин и пароль и выдаёт JWT. Токен передаётся в остальных запросах в заголовке Authorization: Bearer <токен>.
     *
     * @tags users
     * @name LoginCreate
     * @summary Аутентификация
     * @request POST:/users/login
     */
    loginCreate: (body: DsRegisterRequest, params: RequestParams = {}) =>
      this.request<DsLoginResponse, HandlerErrorResponse>({
        path: `/users/login`,
        method: "POST",
        body: body,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Добавляет текущий JWT в чёрный список Redis до конца его срока жизни.
     *
     * @tags users
     * @name LogoutCreate
     * @summary Деавторизация
     * @request POST:/users/logout
     * @secure
     */
    logoutCreate: (params: RequestParams = {}) =>
      this.request<void, HandlerErrorResponse>({
        path: `/users/logout`,
        method: "POST",
        secure: true,
        ...params,
      }),

    /**
     * @description Создаёт пользователя-жильца. Пароль хранится в виде bcrypt-хэша.
     *
     * @tags users
     * @name RegisterCreate
     * @summary Регистрация
     * @request POST:/users/register
     */
    registerCreate: (body: DsRegisterRequest, params: RequestParams = {}) =>
      this.request<DsUser, HandlerErrorResponse>({
        path: `/users/register`,
        method: "POST",
        body: body,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
  utilities = {
    /**
     * @description Опубликованные услуги с тарифом не выше tariff. Доступно гостю; с токеном isMine = 1 у услуг текущего пользователя.
     *
     * @tags utilities
     * @name UtilitiesList
     * @summary Список коммунальных услуг
     * @request GET:/utilities
     * @secure
     */
    utilitiesList: (
      query?: {
        /** тариф не выше, руб. */
        tariff?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<DsUtilityListItem[], HandlerErrorResponse>({
        path: `/utilities`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Создаёт черновик; создатель берётся из JWT. Файлы сохраняются в MinIO под латинскими именами.
     *
     * @tags utilities
     * @name UtilitiesCreate
     * @summary Добавление услуги с изображением и видео
     * @request POST:/utilities
     * @secure
     */
    utilitiesCreate: (
      data: {
        /** название */
        name: string;
        /**
         * изображение
         * @format binary
         */
        image?: File;
        /**
         * короткое видео
         * @format binary
         */
        video?: File;
      },
      params: RequestParams = {},
    ) =>
      this.request<DsUtility, HandlerErrorResponse>({
        path: `/utilities`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.FormData,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags utilities
     * @name DraftList
     * @summary Черновик текущего пользователя
     * @request GET:/utilities/draft
     * @secure
     */
    draftList: (params: RequestParams = {}) =>
      this.request<DsUtility, HandlerErrorResponse>({
        path: `/utilities/draft`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Первая опубликованная услуга с вложенным создателем — вход в ленту из панели вкладок, id не указывается. Доступно гостю; с токеном liked = 1, если пользователь лайкнул услугу.
     *
     * @tags utilities
     * @name FeedList
     * @summary Лента коммунальных услуг (без id)
     * @request GET:/utilities/feed
     * @secure
     */
    feedList: (params: RequestParams = {}) =>
      this.request<DsUtilityFeedItem, HandlerErrorResponse>({
        path: `/utilities/feed`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Опубликованная услуга по id с вложенным создателем, с next=true — следующая после неё (после последней — снова первая). Доступно гостю; с токеном liked = 1, если пользователь лайкнул услугу.
     *
     * @tags utilities
     * @name FeedDetail
     * @summary Лента коммунальных услуг по id
     * @request GET:/utilities/feed/{id}
     * @secure
     */
    feedDetail: (
      id: number,
      query?: {
        /** следующая после id */
        next?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.request<DsUtilityFeedItem, HandlerErrorResponse>({
        path: `/utilities/feed/${id}`,
        method: "GET",
        query: query,
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags utilities
     * @name UtilitiesDetail
     * @summary Подробности опубликованной услуги
     * @request GET:/utilities/{id}
     */
    utilitiesDetail: (id: number, params: RequestParams = {}) =>
      this.request<DsUtility, HandlerErrorResponse>({
        path: `/utilities/${id}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * @description Заполняет поля черновика текущего пользователя, статус draft → published.
     *
     * @tags utilities
     * @name UtilitiesUpdate
     * @summary Публикация услуги
     * @request PUT:/utilities/{id}
     * @secure
     */
    utilitiesUpdate: (
      id: number,
      body: DsPublishUtilityRequest,
      params: RequestParams = {},
    ) =>
      this.request<DsUtility, HandlerErrorResponse>({
        path: `/utilities/${id}`,
        method: "PUT",
        body: body,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags utilities
     * @name UtilitiesDelete
     * @summary Удаление услуги (soft delete)
     * @request DELETE:/utilities/{id}
     * @secure
     */
    utilitiesDelete: (id: number, params: RequestParams = {}) =>
      this.request<void, HandlerErrorResponse>({
        path: `/utilities/${id}`,
        method: "DELETE",
        secure: true,
        ...params,
      }),

    /**
     * @description value: 1 — поставить, 0 — снять лайк текущего пользователя.
     *
     * @tags utilities
     * @name LikeCreate
     * @summary Лайк услуги
     * @request POST:/utilities/{id}/like
     * @secure
     */
    likeCreate: (id: number, body: DsLikeRequest, params: RequestParams = {}) =>
      this.request<DsUtilityLikeResponse, HandlerErrorResponse>({
        path: `/utilities/${id}/like`,
        method: "POST",
        body: body,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
}
